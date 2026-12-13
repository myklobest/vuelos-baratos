"""Ryanair `farfnd/v4` (público, sin clave). Cotiza por adulto -> se estima el total."""
from __future__ import annotations

import random
import time
from datetime import date, datetime

import httpx

from ..config import settings
from ..models import Filters, FlightOption, Passengers
from .base import Pacer, Provider, ProviderBlocked, ProviderError, log

BASE = "https://www.ryanair.com/api/farfnd/v4"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")


class RyanairProvider(Provider):
    name = "ryanair"

    def __init__(self) -> None:
        self.client = httpx.Client(
            headers={"User-Agent": UA, "Accept": "application/json", "Accept-Language": "es-ES,es;q=0.9"},
            timeout=settings.http_timeout,
        )
        self.pacer = Pacer(settings.ryanair_delay_min, settings.ryanair_delay_max)
        self._cache: dict[tuple, dict] = {}

    def _get_month(self, origin: str, dest: str, month_start: date) -> dict:
        key = (origin, dest, month_start)
        if key in self._cache:
            return self._cache[key]
        url = f"{BASE}/oneWayFares/{origin}/{dest}/cheapestPerDay"
        params = {"outboundMonthOfDate": month_start.isoformat(), "currency": "EUR"}
        last_err = "?"
        for attempt in range(4):
            self.pacer.wait()
            try:
                r = self.client.get(url, params=params)
            except httpx.HTTPError as e:  # timeout / red
                last_err = f"{type(e).__name__}"
                time.sleep(2 ** attempt + random.uniform(0, 1.5))
                continue
            if r.status_code == 200:
                data = r.json()
                self._cache[key] = data
                return data
            if r.status_code in (400, 404):  # ruta/mes inexistente
                self._cache[key] = {}
                return {}
            if r.status_code in (403, 409):  # bloqueo o reto: no insistir
                raise ProviderBlocked(f"Ryanair HTTP {r.status_code}")
            last_err = f"HTTP {r.status_code}"
            time.sleep(2 ** attempt + random.uniform(0, 1.5))  # 429 / 5xx
        raise ProviderError(f"Ryanair {origin}-{dest} {month_start:%Y-%m}: {last_err}")

    def calendar_one_way(self, origin, dest, month_start, pax: Passengers, filters: Filters):
        if filters.airlines and "FR" not in filters.airlines:
            return None
        if not filters.airline_allowed(["Ryanair"], ["FR"]):
            return None
        data = self._get_month(origin, dest, month_start)
        fares = ((data or {}).get("outbound") or {}).get("fares") or []
        out: dict[date, FlightOption] = {}
        for f in fares:
            price = (f.get("price") or {}).get("value")
            if f.get("unavailable") or f.get("soldOut") or price is None:
                continue
            dep = datetime.fromisoformat(f["departureDate"]) if f.get("departureDate") else None
            arr = datetime.fromisoformat(f["arrivalDate"]) if f.get("arrivalDate") else None
            if not filters.hour_ok(dep):
                continue
            day = date.fromisoformat(f["day"])
            # Estimación: tarifa por adulto x pasajeros con asiento + recargo fijo por bebé en brazos
            total = float(price) * pax.seated + settings.ryanair_infant_fee * pax.infants_on_lap
            out[day] = FlightOption(
                origin=origin, destination=dest, date=day, price=round(total, 2),
                currency=(f.get("price") or {}).get("currencyCode", "EUR"), source=self.name,
                is_estimate=pax.seated > 1 or pax.infants_on_lap > 0,
                airlines=["Ryanair"], stops=0, departure=dep, arrival=arr,
            )
        if not out:
            log.debug("Ryanair sin tarifas %s-%s %s", origin, dest, month_start)
        return out

    def one_way(self, origin, dest, day, pax, filters, cabin):
        if cabin != "economy":
            return None
        cal = self.calendar_one_way(origin, dest, day.replace(day=1), pax, filters)
        if cal is None:
            return None
        return [cal[day]] if day in cal else []

    def close(self) -> None:
        self.client.close()
