r"""Worker principal conectado a Supabase + Telegram + Resend opcional.

Uso habitual:
  worker\.venv\Scripts\python.exe worker\run_scan.py
  worker\.venv\Scripts\python.exe worker\run_scan.py --quick --force-notify
  worker\.venv\Scripts\python.exe worker\run_scan.py --search-id <UUID> --quick
  worker\.venv\Scripts\python.exe worker\run_scan.py --detect-telegram-chat
"""
from __future__ import annotations

import argparse
import logging
import os
import sys
import uuid
from dataclasses import replace
from datetime import datetime, timezone
from pathlib import Path

# Asegurar que /worker está en sys.path y cargar variables de entorno (.env / .env.local)
sys.path.insert(0, str(Path(__file__).resolve().parent))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from flight_engine.config import settings as default_settings  # noqa: E402
from flight_engine.engine import FlightEngine  # noqa: E402
from flight_engine.notifier import (  # noqa: E402
    detect_telegram_chats,
    send_resend_alert,
    send_telegram_alert,
)
from flight_engine.supabase_client import (  # noqa: E402
    SupabaseError,
    SupabaseRestClient,
    row_to_search_spec,
)
from flight_engine.verdict import assign_verdicts  # noqa: E402

log = logging.getLogger("run_scan")


def should_notify(
    row: dict,
    best_price: float,
    is_new_record: bool,
    force: bool,
) -> tuple[bool, str]:
    """Evalúa las 3 reglas de alerta (`new_record`, `daily_top3`, `under_budget`)."""
    alert_mode = row.get("alert_mode") or "new_record"
    first_alert_sent = bool(row.get("first_alert_sent"))
    max_budget = float(row["max_budget_eur"]) if row.get("max_budget_eur") is not None else None
    prev_lowest = float(row["lowest_price_seen"]) if row.get("lowest_price_seen") is not None else None

    if alert_mode == "new_record":
        if not first_alert_sent:
            return True, "Primer barrido · Top 3 más barato"
        if is_new_record:
            if prev_lowest is not None:
                saved = round(prev_lowest - best_price)
                return True, f"¡Nuevo mínimo histórico! (-{saved} € vs récord anterior)"
            return True, "¡Nuevo mínimo histórico!"
    elif alert_mode == "daily_top3":
        return True, "Resumen Top 3 del barrido"
    elif alert_mode == "under_budget":
        if max_budget is not None and best_price <= max_budget:
            return True, f"Por debajo de tu presupuesto ({max_budget:.0f} €)"

    if force:
        return True, "Envío manual (--force-notify)"
    return False, ""


def handle_detect_telegram() -> int:
    token = (os.getenv("TELEGRAM_BOT_TOKEN") or "").strip()
    if not token:
        print("ERROR: Falta TELEGRAM_BOT_TOKEN en .env.local (o .env).")
        print("1. Crea un bot con @BotFather en Telegram y copia el token.")
        print("2. Añade TELEGRAM_BOT_TOKEN=... a .env.local.")
        print("3. Envíale un mensaje (ej. /start) a tu bot desde tu Telegram y vuelve a ejecutar --detect-telegram-chat.")
        return 1

    try:
        chats = detect_telegram_chats(token)
    except Exception as e:
        print(f"ERROR consultando Telegram: {e}")
        return 1

    if not chats:
        print("No se han encontrado mensajes recientes en el bot.")
        print("Abre tu bot en Telegram, pulsa 'Iniciar' (/start) o envíale un 'hola', y vuelve a ejecutar este comando.")
        return 2

    print("Chats detectados en tu bot de Telegram:")
    for c in chats:
        user = f"@{c['username']}" if c["username"] else "(sin username)"
        print(f"  - TELEGRAM_CHAT_ID={c['chat_id']}  | {c['name']} {user} [{c['type']}] · último: {c['last_text']!r}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Worker de rastreo de vuelos conectado a Supabase + Telegram.")
    parser.add_argument("--quick", action="store_true", help="Barrido rápido (menos consultas a Google y pausas cortas).")
    parser.add_argument("--search-id", help="Ejecuta solo una búsqueda concreta por UUID.")
    parser.add_argument("--force-notify", action="store_true", help="Fuerza el envío de alerta si hay resultados.")
    parser.add_argument("--detect-telegram-chat", action="store_true", help="Detecta tu TELEGRAM_CHAT_ID con getUpdates.")
    parser.add_argument("--dry-run", action="store_true", help="Ejecuta el rastreo sin escribir en Supabase ni enviar alertas.")
    parser.add_argument("-v", "--verbose", action="store_true", help="Logs detallados.")
    args = parser.parse_args()

    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        datefmt="%H:%M:%S",
    )

    if args.detect_telegram_chat:
        return handle_detect_telegram()

    try:
        sb = SupabaseRestClient()
    except SupabaseError as e:
        log.error("%s", e)
        return 1

    cfg = default_settings
    if args.quick:
        cfg = replace(
            cfg,
            max_google_queries=min(cfg.max_google_queries, 4),
            google_delay_min=1.5,
            google_delay_max=3.0,
            ryanair_delay_min=1.0,
            ryanair_delay_max=2.0,
        )

    engine = FlightEngine(cfg=cfg)
    exit_code = 0

    try:
        rows = sb.fetch_searches(args.search_id)
        if not rows:
            log.warning("No hay búsquedas activas en Supabase%s.", f" (id={args.search_id})" if args.search_id else "")
            return 0

        log.info("Iniciando barrido para %d búsqueda(s)...", len(rows))

        for row in rows:
            search_id = str(row["id"])
            run_id = str(uuid.uuid4())
            now_iso = datetime.now(timezone.utc).isoformat()
            prev_lowest = float(row["lowest_price_seen"]) if row.get("lowest_price_seen") is not None else None

            try:
                spec = row_to_search_spec(row)
                result = engine.run(spec)
                deals = result.deals[: cfg.top_n]
                verdicts = assign_verdicts(deals, previous_lowest=prev_lowest)
                status = result.status

                best_deal = deals[0] if deals else None
                is_new_record = bool(
                    best_deal is not None and (prev_lowest is None or best_deal.total_price < prev_lowest)
                )

                log.info(
                    "[%s] estado=%s · %d ofertas · mínimo=%s · récord=%s",
                    spec.name,
                    status,
                    len(deals),
                    f"{best_deal.total_price:.0f} €" if best_deal else "—",
                    "SÍ" if is_new_record else "no",
                )

                if args.dry_run:
                    for idx, d in enumerate(deals, 1):
                        log.info("  #%d %.0f € %s %s (%s)", idx, d.total_price, d.verdict_tags, d.verdict_reason, d.depart_date)
                    continue

                # 1) Guardar Top N en `deals`
                deal_rows = [
                    d.to_row(search_id=search_id, run_id=run_id, rank=idx, is_record=(idx == 1 and is_new_record))
                    for idx, d in enumerate(deals, 1)
                ]
                inserted_deals = sb.insert_deals(deal_rows)
                best_deal_id = str(inserted_deals[0]["id"]) if inserted_deals else None

                # 2) Registrar fila en `price_history`
                stats_summary = result.stats.summary()
                history_row = {
                    "search_id": search_id,
                    "run_id": run_id,
                    "checked_at": now_iso,
                    "min_price": round(best_deal.total_price, 2) if best_deal else None,
                    "currency": spec.currency,
                    "best_depart_date": best_deal.depart_date.isoformat() if best_deal else None,
                    "best_return_date": best_deal.return_date.isoformat() if (best_deal and best_deal.return_date) else None,
                    "best_deal_id": best_deal_id,
                    "results_count": len(deals),
                    "status": status,
                    "queries_made": result.stats.total_queries,
                    "errors_count": len(result.stats.errors),
                    "duration_ms": stats_summary.get("duration_ms"),
                    "details": {
                        "queries": stats_summary.get("queries", {}),
                        "blocked": stats_summary.get("blocked", []),
                        "errors": stats_summary.get("errors", []),
                        "notes": result.notes,
                    },
                }
                sb.insert_price_history(history_row)

                # 3) Evaluar y enviar alertas (Telegram + Resend opcional)
                notified_any = False
                if best_deal is not None:
                    notify, trigger_reason = should_notify(row, best_deal.total_price, is_new_record, args.force_notify)
                    if notify:
                        tg_ok = send_telegram_alert(spec, deals, verdicts, trigger_reason, previous_lowest=prev_lowest)
                        rs_ok = send_resend_alert(spec, deals, verdicts, trigger_reason)
                        notified_any = tg_ok or rs_ok
                        if notified_any and inserted_deals:
                            sb.mark_deals_notified([str(d["id"]) for d in inserted_deals[:3]], now_iso)

                # 4) Actualizar `searches` (mínimo histórico y estado del último barrido)
                patch: dict = {
                    "last_run_at": now_iso,
                    "last_run_status": status,
                    "last_error": result.stats.errors[-1][:500] if result.stats.errors else None,
                }
                if is_new_record and best_deal is not None:
                    patch["lowest_price_seen"] = round(best_deal.total_price, 2)
                    patch["lowest_price_seen_at"] = now_iso
                    patch["lowest_deal_id"] = best_deal_id
                if notified_any and not row.get("first_alert_sent"):
                    patch["first_alert_sent"] = True

                sb.update_search(search_id, patch)

            except Exception as exc:
                exit_code = 1
                log.exception("Error procesando búsqueda %s (%s)", search_id, row.get("name"))
                if not args.dry_run:
                    try:
                        sb.update_search(
                            search_id,
                            {
                                "last_run_at": now_iso,
                                "last_run_status": "error",
                                "last_error": f"{type(exc).__name__}: {exc}"[:500],
                            },
                        )
                    except Exception:
                        pass
    finally:
        engine.close()
        sb.close()

    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
