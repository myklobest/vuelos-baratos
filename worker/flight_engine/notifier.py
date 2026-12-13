"""Alertas por Telegram (principal, móvil) y Resend (correo opcional)."""
from __future__ import annotations

import html
import logging
import os
from datetime import date
from typing import Any

import httpx

from .models import Deal, SearchSpec
from .verdict import format_duration_short

log = logging.getLogger("flight_engine.notifier")

MONTHS_ES = ("ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic")


def _fmt_date(d: date | None) -> str:
    if not d:
        return ""
    return f"{d.day} {MONTHS_ES[d.month - 1]}"


def _fmt_price(price: float, estimate: bool = False) -> str:
    base = f"{price:,.0f} €".replace(",", ".")
    return f"~{base}*" if estimate else base


def _route_label(deal: Deal) -> str:
    if deal.hub:
        return f"{deal.origin} → {deal.hub} → {deal.destination}"
    arrow = "⇄" if deal.return_date else "→"
    return f"{deal.origin} {arrow} {deal.destination}"


def _deal_summary_line(deal: Deal) -> str:
    dates = _fmt_date(deal.depart_date)
    if deal.return_date:
        dates += f" – {_fmt_date(deal.return_date)}"
        if deal.trip_days is not None:
            dates += f" ({deal.trip_days}d)"
    airlines = sorted({a for leg in deal.legs for a in leg.airlines if a})
    air_txt = ", ".join(airlines[:2]) if airlines else "varias"
    dur = format_duration_short(deal.total_duration_minutes)
    stops = "directo" if deal.total_stops == 0 else f"{deal.total_stops} esc."
    meta = f"{air_txt} · {stops}" + (f" · {dur}" if dur else "")
    return f"<b>{_fmt_price(deal.total_price, deal.price_is_estimate)}</b> · {html.escape(dates)}\n   <i>{html.escape(meta)}</i>"


def _buttons_for_deal(deal: Deal, prefix: str = "") -> list[dict[str, str]]:
    """Genera 1 botón (ruta normal) o 2 botones claros Tramo 1 / Tramo 2 (ruta con Hub)."""
    if not deal.deep_links:
        return []
    if deal.hub and len(deal.deep_links) >= 2:
        l1, l2 = deal.deep_links[0], deal.deep_links[1]
        t1 = f"{prefix}Tramo 1 · {deal.origin}⇄{deal.hub}"
        t2 = f"{prefix}Tramo 2 · {deal.hub}⇄{deal.destination}"
        return [
            {"text": t1[:60], "url": l1.url},
            {"text": t2[:60], "url": l2.url},
        ]
    primary = deal.deep_links[0]
    label = f"{prefix}Abrir ({_fmt_price(deal.total_price)})"
    return [{"text": label[:60], "url": primary.url}]


def build_telegram_payload(
    spec: SearchSpec,
    deals: list[Deal],
    verdicts: dict[str, Deal],
    trigger_reason: str,
    previous_lowest: float | None = None,
) -> tuple[str, list[list[dict[str, str]]]]:
    """Construye mensaje HTML limpio para móvil y teclado inline con enlaces directos."""
    cheapest = verdicts.get("cheapest") or deals[0]
    best_value = verdicts.get("best_value")
    fastest = verdicts.get("fastest")

    lines = [
        f"✈️ <b>{html.escape(spec.name)}</b>",
        f"<i>{html.escape(trigger_reason)}</i>",
        f"Ruta: <code>{html.escape(_route_label(cheapest))}</code> · {html.escape(spec.pax.label())}",
        "",
    ]

    # 1) Más barato
    lines.append(f"💸 <b>Más barato:</b> {_deal_summary_line(cheapest)}")
    if cheapest.verdict_reason:
        lines.append(f"   {html.escape(cheapest.verdict_reason)}")

    # 2) Mejor equilibrio
    if best_value and best_value is not cheapest:
        lines.append("")
        lines.append(f"⚖️ <b>Mejor equilibrio:</b> {_deal_summary_line(best_value)}")
        if best_value.verdict_reason:
            lines.append(f"   {html.escape(best_value.verdict_reason)}")

    # 3) Más corto
    if fastest and fastest is not cheapest and fastest is not best_value:
        lines.append("")
        lines.append(f"⚡ <b>Más corto:</b> {_deal_summary_line(fastest)}")
        if fastest.verdict_reason:
            lines.append(f"   {html.escape(fastest.verdict_reason)}")

    # Resto del Top 3 si faltan opciones por listar
    shown_ids = {id(cheapest)}
    if best_value:
        shown_ids.add(id(best_value))
    if fastest:
        shown_ids.add(id(fastest))
    extra_top3 = [d for d in deals[:3] if id(d) not in shown_ids]
    if extra_top3:
        lines.append("")
        lines.append("📋 <b>Otras del Top 3:</b>")
        for idx, d in enumerate(extra_top3, start=2):
            dates = _fmt_date(d.depart_date) + (f"–{_fmt_date(d.return_date)}" if d.return_date else "")
            lines.append(f"• {_fmt_price(d.total_price, d.price_is_estimate)} · {html.escape(dates)}")

    if any(d.price_is_estimate for d in deals[:3]):
        lines.append("")
        lines.append("<i>* Precio estimado según tarifa base; confirmar al abrir el enlace.</i>")

    # Botones inline (máximo 2 filas limpias para móvil)
    keyboard: list[list[dict[str, str]]] = []
    row1 = _buttons_for_deal(cheapest, prefix="💸 " if (best_value and best_value is not cheapest) else "✈️ ")
    if row1:
        keyboard.append(row1)
    if best_value and best_value is not cheapest:
        row2 = _buttons_for_deal(best_value, prefix="⚖️ ")
        if row2:
            keyboard.append(row2)
    elif fastest and fastest is not cheapest:
        row2 = _buttons_for_deal(fastest, prefix="⚡ ")
        if row2:
            keyboard.append(row2)

    return "\n".join(lines), keyboard


def detect_telegram_chats(bot_token: str, timeout: float = 15.0) -> list[dict[str, Any]]:
    """Consulta `getUpdates` del bot para detectar el `TELEGRAM_CHAT_ID` del usuario."""
    url = f"https://api.telegram.org/bot{bot_token.strip()}/getUpdates"
    with httpx.Client(timeout=timeout) as client:
        r = client.get(url)
        if r.status_code >= 400:
            raise RuntimeError(f"Telegram getUpdates HTTP {r.status_code}: {r.text[:300]}")
        data = r.json()
    if not data.get("ok"):
        raise RuntimeError(f"Telegram error: {data}")

    chats: dict[int, dict[str, Any]] = {}
    for upd in data.get("result") or []:
        msg = upd.get("message") or upd.get("edited_message") or upd.get("channel_post") or {}
        chat = msg.get("chat") or {}
        cid = chat.get("id")
        if cid is not None:
            chats[int(cid)] = {
                "chat_id": str(cid),
                "type": chat.get("type", ""),
                "username": chat.get("username") or "",
                "name": " ".join(filter(None, [chat.get("first_name"), chat.get("last_name"), chat.get("title")])),
                "last_text": (msg.get("text") or "")[:60],
            }
    return list(chats.values())


def send_telegram_alert(
    spec: SearchSpec,
    deals: list[Deal],
    verdicts: dict[str, Deal],
    trigger_reason: str,
    previous_lowest: float | None = None,
    timeout: float = 20.0,
) -> bool:
    token = (os.getenv("TELEGRAM_BOT_TOKEN") or "").strip()
    chat_id = (os.getenv("TELEGRAM_CHAT_ID") or "").strip()
    if not token or not chat_id:
        log.warning("Telegram no configurado (falta TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID)")
        return False

    text, keyboard = build_telegram_payload(spec, deals, verdicts, trigger_reason, previous_lowest)
    payload: dict[str, Any] = {
        "chat_id": chat_id,
        "text": text,
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
    }
    if keyboard:
        payload["reply_markup"] = {"inline_keyboard": keyboard}

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    with httpx.Client(timeout=timeout) as client:
        r = client.post(url, json=payload)
        if r.status_code >= 400:
            log.error("Error enviando Telegram (HTTP %s): %s", r.status_code, r.text[:300])
            return False
        body = r.json()
        if not body.get("ok"):
            log.error("Telegram respondió error: %s", body)
            return False
    log.info("Alerta Telegram enviada correctamente para '%s'", spec.name)
    return True


def send_resend_alert(
    spec: SearchSpec,
    deals: list[Deal],
    verdicts: dict[str, Deal],
    trigger_reason: str,
    timeout: float = 20.0,
) -> bool:
    """Envía correo opcional vía Resend SOLO si existen RESEND_API_KEY y ALERT_EMAIL_TO."""
    api_key = (os.getenv("RESEND_API_KEY") or "").strip()
    to_email = (os.getenv("ALERT_EMAIL_TO") or "").strip()
    if not api_key or not to_email:
        return False

    from_email = (os.getenv("RESEND_FROM") or "Vuelos Baratos <onboarding@resend.dev>").strip()
    cheapest = verdicts.get("cheapest") or deals[0]
    subject = f"✈️ {spec.name}: {_fmt_price(cheapest.total_price)} ({trigger_reason})"

    items_html = []
    for i, d in enumerate(deals[:5], 1):
        tags = ", ".join(
            {"cheapest": "Más barato", "best_value": "Mejor equilibrio", "fastest": "Más corto"}.get(t, t)
            for t in d.verdict_tags
        )
        links_html = " · ".join(
            f'<a href="{html.escape(l.url)}">{html.escape(l.label)}</a>' for l in d.deep_links[:2]
        )
        dates = _fmt_date(d.depart_date) + (f" – {_fmt_date(d.return_date)}" if d.return_date else "")
        badge = f" <b>[{html.escape(tags)}]</b>" if tags else ""
        reason = f"<br><small>{html.escape(d.verdict_reason)}</small>" if d.verdict_reason else ""
        items_html.append(
            f"<li style='margin-bottom:10px'><b>#{i} {_fmt_price(d.total_price, d.price_is_estimate)}</b>"
            f"{badge} · {html.escape(_route_label(d))} · {html.escape(dates)}{reason}<br>{links_html}</li>"
        )

    html_body = (
        f"<h2>✈️ {html.escape(spec.name)}</h2>"
        f"<p><b>{html.escape(trigger_reason)}</b> · {html.escape(spec.pax.label())}</p>"
        f"<ol>{''.join(items_html)}</ol>"
    )

    with httpx.Client(timeout=timeout) as client:
        r = client.post(
            "https://api.resend.com/emails",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={
                "from": from_email,
                "to": [e.strip() for e in to_email.split(",") if e.strip()],
                "subject": subject,
                "html": html_body,
            },
        )
        if r.status_code >= 400:
            log.error("Error enviando email Resend (HTTP %s): %s", r.status_code, r.text[:300])
            return False
    log.info("Alerta por correo (Resend) enviada a %s", to_email)
    return True
