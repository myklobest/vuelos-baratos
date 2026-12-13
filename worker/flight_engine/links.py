"""Deep links de compra/revisión (patrones de investigacion.md §4)."""
from __future__ import annotations

import base64
from datetime import date
from urllib.parse import urlencode

from .models import Passengers

_SEAT = {"economy": 1, "premium-economy": 2, "business": 3, "first": 4}


# ---------------------------------------------------------------- Google Flights (tfs protobuf)
def _varint(n: int) -> bytes:
    out = bytearray()
    while n > 0x7F:
        out.append((n & 0x7F) | 0x80)
        n >>= 7
    out.append(n)
    return bytes(out)


def _int(f: int, v: int) -> bytes:
    return _varint(f << 3) + _varint(v)


def _bytes(f: int, d: bytes | str) -> bytes:
    d = d.encode() if isinstance(d, str) else d
    return _varint(f << 3 | 2) + _varint(len(d)) + d


def google_flights_url(origin: str, dest: str, d_out: date, d_in: date | None, pax: Passengers,
                       cabin: str = "economy", currency: str = "EUR") -> str:
    """Búsqueda de Google Flights con fechas, aeropuertos y pasajeros (campo 8: 1 adt, 2 chd, 3 inf asiento, 4 inf brazos)."""
    legs = [(d_out, origin, dest)] + ([(d_in, dest, origin)] if d_in else [])
    msg = b""
    for d, a, b in legs:
        leg = _bytes(2, d.isoformat()) + _bytes(13, _bytes(2, a)) + _bytes(14, _bytes(2, b))
        msg += _bytes(3, leg)
    codes = [1] * pax.adults + [2] * pax.children + [3] * pax.infants_in_seat + [4] * pax.infants_on_lap
    msg += b"".join(_int(8, p) for p in codes) + _int(9, _SEAT.get(cabin, 1)) + _int(19, 1 if d_in else 2)
    tfs = base64.urlsafe_b64encode(msg).decode().rstrip("=")
    return f"https://www.google.com/travel/flights/search?tfs={tfs}&hl=es&gl=es&curr={currency}"


# ---------------------------------------------------------------- Ryanair
def ryanair_url(origin: str, dest: str, d_out: date, d_in: date | None, pax: Passengers) -> str:
    """Selección de vuelos Ryanair. Categorías: adults 16+, teens 12-15, children 2-11, infants <2."""
    ages = pax.ages_for_children()
    teens = sum(1 for a in ages if a >= 12)
    params = {
        "adults": pax.adults,
        "teens": teens,
        "children": pax.children - teens + pax.infants_in_seat,
        "infants": pax.infants_on_lap,
        "dateOut": d_out.isoformat(),
        "dateIn": d_in.isoformat() if d_in else "",
        "isConnectedFlight": "false",
        "discount": 0,
        "promoCode": "",
        "isReturn": "true" if d_in else "false",
        "originIata": origin,
        "destinationIata": dest,
    }
    return "https://www.ryanair.com/es/es/trip/flights/select?" + urlencode(params)


# ---------------------------------------------------------------- Skyscanner
def skyscanner_url(origin: str, dest: str, d_out: date, d_in: date | None, pax: Passengers,
                   cabin: str = "economy") -> str:
    """Skyscanner Referrals: adultsv2 entero, childrenv2 = edades separadas por | (bebés = edad 0/1)."""
    ages = pax.ages_for_children() + [1] * (pax.infants_in_seat + pax.infants_on_lap)
    path = f"{origin.lower()}/{dest.lower()}/{d_out.strftime('%y%m%d')}/"
    if d_in:
        path += f"{d_in.strftime('%y%m%d')}/"
    params = {"adultsv2": pax.adults, "cabinclass": cabin.replace("-", ""), "rtn": 1 if d_in else 0}
    if ages:
        params["childrenv2"] = "|".join(str(a) for a in ages)
    return f"https://www.skyscanner.es/transporte/vuelos/{path}?" + urlencode(params)
