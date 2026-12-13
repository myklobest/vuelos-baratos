"""Triple veredicto determinista (sin APIs de IA de pago).

Calcula sobre el Top N de un barrido tres etiquetas claras:
  - cheapest:   opción más barata (desempate por menos escalas y menor duración)
  - fastest:    opción más corta en tiempo de vuelo (o menos escalas si faltan horas)
  - best_value: mejor equilibrio entre precio, escalas, duración y horarios razonables

Además genera un motivo corto en español para mostrar en la web y en Telegram.
"""
from __future__ import annotations

from .models import Deal


def format_duration_short(minutes: int | None) -> str:
    if not minutes or minutes <= 0:
        return ""
    h, m = divmod(int(minutes), 60)
    return f"{h}h {m:02d}m" if h else f"{m}m"


def _stops_label(stops: int) -> str:
    if stops <= 0:
        return "directo"
    if stops == 1:
        return "1 escala"
    return f"{stops} escalas"


def _schedule_penalty(deal: Deal) -> float:
    """Penalización 0.0..1.0 por horarios incómodos (madrugadas <06:00 o llegadas >=23:30)."""
    penalties = []
    for leg in deal.legs:
        if leg.departure is not None:
            h = leg.departure.hour
            if h < 6 or h >= 23:
                penalties.append(1.0)
            elif h < 7 or h >= 22:
                penalties.append(0.4)
            else:
                penalties.append(0.0)
        if leg.arrival is not None:
            h = leg.arrival.hour
            if h < 6 or h >= 23:
                penalties.append(0.7)
            else:
                penalties.append(0.0)
    if not penalties:
        return 0.0
    return sum(penalties) / len(penalties)


def assign_verdicts(deals: list[Deal], previous_lowest: float | None = None) -> dict[str, Deal]:
    """Asigna `verdict_tags` y `verdict_reason` in-place y devuelve mapa {tag: Deal}."""
    if not deals:
        return {}

    for d in deals:
        d.verdict_tags = []
        d.verdict_reason = None

    # 1) Más barato
    cheapest = min(
        deals,
        key=lambda d: (
            d.total_price,
            d.total_stops,
            d.total_duration_minutes if d.total_duration_minutes is not None else 10**9,
        ),
    )

    # 2) Más corto
    with_dur = [d for d in deals if d.total_duration_minutes is not None]
    if with_dur:
        fastest = min(
            with_dur,
            key=lambda d: (d.total_duration_minutes or 10**9, d.total_stops, d.total_price),
        )
    else:
        fastest = min(deals, key=lambda d: (d.total_stops, d.total_price))

    # 3) Mejor equilibrio (precio 55%, escalas 20%, duración 15%, horarios razonables 10%)
    min_price = max(cheapest.total_price, 1.0)
    max_stops = max((d.total_stops for d in deals), default=1) or 1
    min_dur = min((d.total_duration_minutes for d in with_dur), default=None)

    def value_score(d: Deal) -> tuple[float, float]:
        price_part = (d.total_price - cheapest.total_price) / min_price
        stops_part = d.total_stops / max_stops
        if min_dur and d.total_duration_minutes:
            dur_part = (d.total_duration_minutes - min_dur) / max(min_dur, 60)
        else:
            dur_part = 0.0
        sched_part = _schedule_penalty(d)
        score = 0.55 * price_part + 0.20 * stops_part + 0.15 * dur_part + 0.10 * sched_part
        return (score, d.total_price)

    best_value = min(deals, key=value_score)

    # Asignar etiquetas en orden consistente
    cheapest.verdict_tags.append("cheapest")
    if "best_value" not in best_value.verdict_tags:
        best_value.verdict_tags.append("best_value")
    if "fastest" not in fastest.verdict_tags:
        fastest.verdict_tags.append("fastest")

    # Generar motivos cortos en español
    for d in deals:
        diff_min = round(d.total_price - cheapest.total_price)
        dur_txt = format_duration_short(d.total_duration_minutes)
        stops_txt = _stops_label(d.total_stops)
        tags = set(d.verdict_tags)

        if "cheapest" in tags:
            parts = []
            if previous_lowest is not None and d.total_price < previous_lowest:
                saved = round(previous_lowest - d.total_price)
                parts.append(f"Mínimo histórico (-{saved} € vs récord anterior)")
            elif previous_lowest is not None:
                delta_hist = round(d.total_price - previous_lowest)
                if delta_hist == 0:
                    parts.append("Iguala el mínimo histórico")
                else:
                    parts.append(f"+{delta_hist} € vs mínimo histórico")
            else:
                parts.append("Precio más bajo del barrido")

            if "best_value" in tags and "fastest" in tags:
                parts.append("también el más equilibrado y corto")
            elif "best_value" in tags:
                parts.append("también mejor equilibrio")
            elif "fastest" in tags:
                parts.append("también el más corto")

            detail = f"{stops_txt}" + (f", {dur_txt}" if dur_txt else "")
            d.verdict_reason = f"{' · '.join(parts)} ({detail})"

        elif "best_value" in tags:
            advantages = []
            if d.total_stops < cheapest.total_stops:
                diff_s = cheapest.total_stops - d.total_stops
                advantages.append(f"{diff_s} escala{'s' if diff_s > 1 else ''} menos")
            if (
                d.total_duration_minutes
                and cheapest.total_duration_minutes
                and d.total_duration_minutes < cheapest.total_duration_minutes - 20
            ):
                saved_m = cheapest.total_duration_minutes - d.total_duration_minutes
                advantages.append(f"{format_duration_short(saved_m)} menos de vuelo")
            if _schedule_penalty(d) < _schedule_penalty(cheapest) - 0.2:
                advantages.append("horario más cómodo")
            if not advantages:
                advantages.append(f"{stops_txt}" + (f", {dur_txt}" if dur_txt else ""))
            extra = " · también el más corto" if "fastest" in tags else ""
            d.verdict_reason = f"+{diff_min} € vs mínimo · {', '.join(advantages)}{extra}"

        elif "fastest" in tags:
            dur_part = f"{dur_txt}, " if dur_txt else ""
            d.verdict_reason = f"Vuelo más corto ({dur_part}{stops_txt}) · +{diff_min} € vs mínimo"

        else:
            dur_part = f" · {dur_txt}" if dur_txt else ""
            d.verdict_reason = f"+{diff_min} € vs mínimo · {stops_txt}{dur_part}"

    return {
        "cheapest": cheapest,
        "best_value": best_value,
        "fastest": fastest,
    }
