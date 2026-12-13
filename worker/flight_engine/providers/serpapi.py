"""SerpApi Google Flights (respaldo opcional, 250 búsquedas/mes gratis).

Solo se activa si existe SERPAPI_KEY y Google directo está bloqueado. Máximo
MAX_SERPAPI_QUERIES_PER_RUN consultas por barrido. Solo se usa el primer paso
(precio total + google_flights_url); no se piden departure_token/booking_token.
"""
from __future__ import annotations

from datetime import date, datetime

import httpx

from ..config import settings
from ..models import Filters, FlightOption, Passengers, RoundTripQuote
from .base import Pacer, Provider, ProviderBlocked, ProviderError

_CABIN = {"economy": 1, "premium-economy": 2, "business": 3, "first": 4}


class SerpApiProvider(Provider):
    name = "serpapi"

    def __init__(self, api_key: str) -> None:
        self.key = api_key
        self.client = httpx.Client(timeout=120)
        self.pacer = Pacer(1, 2)
        self.used = 0

    def _search(self, params: dict) -> list[dict]:
        if self.used >= settings.max_serpapi_queries:
            raise ProviderBlocked("SerpApi: presupuesto por barrido agotado")
        self.used += 1
        self.pacer.wait()
        try:
            r = self.client.get("https://serpapi.com/search", params={**params, "api_key": self.key})
        except httpx.HTTPError as e:
            raise ProviderError(f"SerpApi {type(e).__name__}") from e
        if r.status_code in (401, 403, 429):
            raise ProviderBlocked(f"SerpApi HTTP {r.status_code}")
        if r.status_code >= 400:
            raise ProviderError(f"SerpApi HTTP {r.status_code}")
        data = r.json()
        if data.get("error"):
            if "hasn't returned any results" in data["error"]:
                return []
            raise ProviderError(f"SerpApi: {data['error']}")
        return (data.get("best_flights") or []) + (data.get("other_flights") or [])

    @staticmethod
    def _base(o: str, d: str, pax: Passengers, f: Filters, cabin: str) -> dict:
        p = {"engine": "google_flights", "departure_id": o, "arrival_id": d,
             "adults": pax.adults, "children": pax.children,
             "infants_in_seat": pax.infants_in_seat, "infants_on_lap": pax.infants_on_lap,
             "travel_class": _CABIN.get(cabin, 1), "currency": "EUR", "hl": "es", "gl": "es"}
        if f.max_stops is not None:
            p["stops"] = min(f.max_stops + 1, 3)  # 1 = sin escalas, 2 = <=1, 3 = <=2
        if f.airlines:
            p["include_airlines"] = ",".join(f.airlines)
        return p

    @staticmethod
    def _times(item: dict) -> tuple[datetime | None, datetime | None, list[str], int]:
        fl = item.get("flights") or []
        def t(x):
            try:
                return datetime.strptime(x["time"], "%Y-%m-%d %H:%M")
            except Exception:
                return None
        dep = t(fl[0]["departure_airport"]) if fl else None
        arr = t(fl[-1]["arrival_airport"]) if fl else None
        airlines = sorted({x.get("airline", "") for x in fl if x.get("airline")})
        return dep, arr, airlines, max(len(fl) - 1, 0)

    def one_way(self, origin, dest, day: date, pax, filters, cabin):
        items = self._search({**self._base(origin, dest, pax, filters, cabin), "type": "2",
                              "outbound_date": day.isoformat()})
        out = []
        for it in items:
            if it.get("price") is None:
                continue
            dep, arr, al, stops = self._times(it)
            out.append(FlightOption(origin=origin, destination=dest, date=day, price=float(it["price"]),
                                    currency="EUR", source=self.name, airlines=al, stops=stops,
                                    departure=dep, arrival=arr))
        return out

    def round_trip(self, origin, dest, d_out, d_in, pax, filters, cabin):
        items = self._search({**self._base(origin, dest, pax, filters, cabin), "type": "1",
                              "outbound_date": d_out.isoformat(), "return_date": d_in.isoformat()})
        out = []
        for it in items:
            if it.get("price") is None:
                continue
            dep, arr, al, stops = self._times(it)
            out.append(RoundTripQuote(origin=origin, destination=dest, depart_date=d_out, return_date=d_in,
                                      price=float(it["price"]), currency="EUR", source=self.name,
                                      airlines=al, stops=stops, departure=dep, arrival=arr))
        return out

    def close(self) -> None:
        self.client.close()
