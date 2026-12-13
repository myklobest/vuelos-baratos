"""Ventanas de fechas y muestreo inteligente para no disparar cientos de consultas."""
from __future__ import annotations

from datetime import date, timedelta
from typing import Iterable


def daterange(start: date, end: date) -> list[date]:
    return [start + timedelta(days=i) for i in range((end - start).days + 1)]


def month_starts(start: date, end: date) -> list[date]:
    out, cur = [], start.replace(day=1)
    while cur <= end:
        out.append(cur)
        cur = (cur.replace(day=28) + timedelta(days=4)).replace(day=1)
    return out


def clamp_future(start: date, today: date | None = None) -> date:
    """No buscar fechas pasadas (mañana como pronto)."""
    today = today or date.today()
    return max(start, today + timedelta(days=1))


def round_trip_candidates(depart_from: date, depart_to: date, min_days: int, max_days: int,
                          return_by: date | None) -> list[tuple[date, int]]:
    """Todas las combinaciones (salida, duración) válidas."""
    out = []
    for d in daterange(depart_from, depart_to):
        for k in range(min_days, max_days + 1):
            if return_by is None or d + timedelta(days=k) <= return_by:
                out.append((d, k))
    return out


def spread_sample(candidates: list[tuple[date, int]], n: int, min_days: int, max_days: int) -> list[tuple[date, int]]:
    """Exploración: n salidas repartidas uniformemente por la ventana (con paso no múltiplo de 7,
    así se cubren distintos días de la semana) alternando duración mínima / media / máxima."""
    if not candidates or n <= 0:
        return []
    departures = sorted({d for d, _ in candidates})
    stays_cycle = sorted({min_days, (min_days + max_days) // 2, max_days})
    if len(stays_cycle) > 1:  # empezar por la media suele ser representativo
        stays_cycle = [stays_cycle[len(stays_cycle) // 2]] + [s for s in stays_cycle if s != stays_cycle[len(stays_cycle) // 2]]
    valid = set(candidates)
    picks: list[tuple[date, int]] = []
    if n >= len(departures):
        idxs = list(range(len(departures)))
    else:
        step = (len(departures) - 1) / max(n - 1, 1)
        idxs = sorted({round(i * step) for i in range(n)})
    for j, idx in enumerate(idxs):
        d = departures[idx]
        for s in stays_cycle[j % len(stays_cycle):] + stays_cycle[: j % len(stays_cycle)]:
            if (d, s) in valid:
                picks.append((d, s))
                break
    return picks[:n]


def neighbours(point: tuple[date, int], min_days: int, max_days: int,
               radii: Iterable[int] = (3, -3, 1, -1, 7, -7, 2, -2)) -> list[tuple[date, int]]:
    """Refinamiento alrededor de un buen precio: mover la salida ±N días y probar otras duraciones."""
    d, k = point
    out = [(d + timedelta(days=r), k) for r in radii]
    for s in (min_days, max_days, (min_days + max_days) // 2, k - 1, k + 1, k - 2, k + 2):
        if min_days <= s <= max_days and s != k:
            out.append((d, s))
    return out
