"""Prueba local de la Fase 1 con datos reales de hoy.

Uso (desde la raíz del proyecto):
    worker\\.venv\\Scripts\\python.exe worker\\test_local.py          # ambos casos
    worker\\.venv\\Scripts\\python.exe worker\\test_local.py --quick  # verificación rápida (pocas fechas)
    worker\\.venv\\Scripts\\python.exe worker\\test_local.py A        # solo caso A
    worker\\.venv\\Scripts\\python.exe worker\\test_local.py B        # solo caso B

Caso A: MAD -> PEK, ventana flexible febrero-abril, 7-12 días, 2 adultos + 1 niño (5).
Caso B: OVD -> ALC (estancia 2-4 días) -> CGN y vuelta (CGN -> ALC -> OVD), fin de año,
        2 adultos + 1 niño (5). Top 5 por precio total sumado + enlaces directos.

Resultado JSON (filas listas para la tabla `deals`) en worker/output/.
"""
from __future__ import annotations

import argparse
import json
import logging
import sys
import uuid
from dataclasses import replace
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")  # consola Windows: €, flechas, emojis

from flight_engine.config import settings as default_settings  # noqa: E402
from flight_engine.engine import FlightEngine  # noqa: E402
from flight_engine.models import HubConfig, Passengers, SearchSpec  # noqa: E402
from flight_engine.report import print_result  # noqa: E402

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)-7s %(message)s", datefmt="%H:%M:%S")
logging.getLogger("primp").setLevel(logging.WARNING)
logging.getLogger("httpx").setLevel(logging.WARNING)

FAMILIA = Passengers(adults=2, children=1, child_ages=(5,))
TODAY = date.today()


def _next_year_for(month: int) -> int:
    """Año del próximo febrero (o del mes indicado) a partir de hoy."""
    return TODAY.year + (1 if TODAY.month >= month else 0)


def caso_a(quick: bool = False) -> SearchSpec:
    y = _next_year_for(2)
    if quick:
        return SearchSpec(
            name=f"Caso A (quick) · MAD → PEK · feb {y} · 7-10 días",
            origins=("MAD",), destinations=("PEK",),
            depart_from=date(y, 2, 1), depart_to=date(y, 2, 15), return_by=None,
            min_trip_days=7, max_trip_days=10, pax=FAMILIA,
        )
    start, end = SearchSpec.months_window([f"{y}-02", f"{y}-04"])
    return SearchSpec(
        name=f"Caso A · MAD → PEK · feb-abr {y} · 7-12 días",
        origins=("MAD",), destinations=("PEK",),
        depart_from=start, depart_to=end, return_by=None,
        min_trip_days=7, max_trip_days=12, pax=FAMILIA,
    )


def caso_b(quick: bool = False) -> SearchSpec:
    # Fin de año: salida entre el 22 y el 28 de diciembre, regreso como tarde el 8 de enero
    y = TODAY.year if TODAY.month == 12 and TODAY.day <= 26 else TODAY.year + (0 if TODAY.month < 12 else 1)
    if quick:
        return SearchSpec(
            name=f"Caso B (quick) · OVD → ALC (2-3 días) → CGN y vuelta · fin de año {y}/{y + 1}",
            origins=("OVD",), destinations=("CGN",),
            depart_from=date(y, 12, 22), depart_to=date(y, 12, 26), return_by=date(y + 1, 1, 5),
            min_trip_days=7, max_trip_days=12, pax=FAMILIA,
            hub=HubConfig(airports=("ALC",), min_days=2, max_days=3, return_mode="via_hub",
                          return_max_layover_days=1),
        )
    return SearchSpec(
        name=f"Caso B · OVD → ALC (2-4 días) → CGN y vuelta · fin de año {y}/{y + 1}",
        origins=("OVD",), destinations=("CGN",),
        depart_from=date(y, 12, 22), depart_to=date(y, 12, 28), return_by=date(y + 1, 1, 8),
        min_trip_days=7, max_trip_days=14, pax=FAMILIA,
        hub=HubConfig(airports=("ALC",), min_days=2, max_days=4, return_mode="via_hub",
                      return_max_layover_days=1),
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Prueba local del motor de vuelos (Fase 1)")
    parser.add_argument("cases", nargs="*", help="Casos a ejecutar: A, B (por defecto ambos)")
    parser.add_argument("--quick", "-q", action="store_true",
                        help="Modo rápido: menos fechas y menos consultas Google para verificar rápido")
    args = parser.parse_args()

    which = [w.upper() for w in (args.cases or ["A", "B"])]
    out_dir = Path(__file__).resolve().parent / "output"
    out_dir.mkdir(exist_ok=True)
    cfg = replace(default_settings, max_google_queries=6) if args.quick else default_settings
    engine = FlightEngine(cfg=cfg)
    ok = True
    try:
        for tag, factory in (("A", caso_a), ("B", caso_b)):
            if tag not in which:
                continue
            spec = factory(quick=args.quick)
            res = engine.run(spec)
            print_result(res)
            run_id = str(uuid.uuid4())
            rows = [d.to_row(None, run_id, i) for i, d in enumerate(res.deals, 1)]
            path = out_dir / f"caso_{tag.lower()}.json"
            path.write_text(json.dumps({"status": res.status, "stats": res.stats.summary(),
                                        "notes": res.notes, "deals": rows}, ensure_ascii=False, indent=2),
                            encoding="utf-8")
            print(f"\n  JSON guardado en {path}")
            ok = ok and bool(res.deals)
    finally:
        engine.close()
    print("\nRESULTADO:", "OK ✅ (hay precios y enlaces)" if ok else "SIN RESULTADOS en algún caso ❌")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
