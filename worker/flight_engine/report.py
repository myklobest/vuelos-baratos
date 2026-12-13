"""Salida legible por consola."""
from __future__ import annotations

from .engine import SearchResult

_DIAS = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"]


def _d(x) -> str:
    return f"{_DIAS[x.weekday()]} {x:%d/%m/%Y}"


def _t(x) -> str:
    return x.strftime("%H:%M") if x else "--:--"


def print_result(res: SearchResult) -> None:
    s = res.spec
    print("\n" + "=" * 100)
    print(f"  {s.name}  ·  {s.pax.label()}  ·  estado: {res.status.upper()}")
    print("=" * 100)
    for n in res.notes:
        print(f"  · {n}")
    st = res.stats.summary()
    print(f"  · Consultas: {st['queries']}  ·  duración: {st['duration_ms'] / 1000:.1f}s")
    if st["blocked"]:
        print(f"  · BLOQUEADOS: {st['blocked']}")
    for e in st["errors"][:8]:
        print(f"  ! {e}")
    if not res.deals:
        print("\n  (sin resultados)")
        return
    print(f"\n  TOP {len(res.deals)} más barato (precio total para todos los pasajeros):")
    for i, deal in enumerate(res.deals, 1):
        est = " (estimado*)" if deal.price_is_estimate else ""
        days = f" · {deal.trip_days} días" if deal.trip_days is not None else ""
        hub = f" vía {deal.hub}" if deal.hub else ""
        ret = f" → {_d(deal.return_date)}" if deal.return_date else ""
        print(f"\n  #{i}  {deal.total_price:,.2f} {deal.currency}{est}  |  {deal.origin}{hub} → {deal.destination}"
              f"  |  {_d(deal.depart_date)}{ret}{days}")
        if len(deal.legs) > 1:
            for leg in deal.legs:
                e = "*" if leg.is_estimate else ""
                al = ", ".join(leg.airlines) or "?"
                stops = "directo" if leg.stops == 0 else f"{leg.stops} escala(s)"
                print(f"       {leg.kind:<15} {leg.origin}→{leg.destination}  {_d(leg.date)}  "
                      f"{_t(leg.departure)}-{_t(leg.arrival)}  {leg.price:>8.2f}€{e}  {al} · {stops} · [{leg.source}]")
        else:
            leg = deal.legs[0]
            print(f"       {', '.join(leg.airlines) or '?'} · "
                  f"{'directo' if leg.stops == 0 else str(leg.stops) + ' escala(s)'} (ida) · "
                  f"sale {_t(leg.departure)} · fuente {leg.source}")
        for link in deal.deep_links:
            print(f"       🔗 {link.label}: {link.url}")
    if any(d.price_is_estimate for d in res.deals):
        print("\n  * Ryanair solo cotiza por adulto: total = tarifa × pasajeros con asiento. Confirmar en el enlace.")
