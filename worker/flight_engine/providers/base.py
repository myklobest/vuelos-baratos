"""Interfaz común de proveedores de precios.

Cada proveedor implementa lo que sabe hacer y devuelve `None` en lo que no soporta,
de modo que el motor puede intercambiarlos o combinarlos sin cambios.
"""
from __future__ import annotations

import logging
import random
import time
from abc import ABC
from datetime import date

from ..models import Filters, FlightOption, Passengers, RoundTripQuote

log = logging.getLogger("flight_engine")


class ProviderError(Exception):
    """Fallo puntual (timeout, parseo, 5xx tras reintentos). El barrido continúa."""


class ProviderBlocked(ProviderError):
    """Bloqueo/reto/consentimiento no resoluble. Se deja de usar el proveedor en este barrido."""


class Pacer:
    """Pausa aleatoria entre peticiones consecutivas del mismo proveedor."""

    def __init__(self, lo: float, hi: float):
        self.lo, self.hi, self._last = lo, hi, 0.0

    def wait(self) -> None:
        if self._last:
            gap = random.uniform(self.lo, self.hi) - (time.monotonic() - self._last)
            if gap > 0:
                time.sleep(gap)
        self._last = time.monotonic()


class Provider(ABC):
    name: str = "base"

    def calendar_one_way(self, origin: str, dest: str, month_start: date, pax: Passengers,
                         filters: Filters) -> dict[date, FlightOption] | None:
        """Precio mínimo por día de un mes completo. None = no soportado / ruta no operada."""
        return None

    def one_way(self, origin: str, dest: str, day: date, pax: Passengers, filters: Filters,
                cabin: str) -> list[FlightOption] | None:
        """Opciones de solo ida para un día. None = no soportado."""
        return None

    def round_trip(self, origin: str, dest: str, d_out: date, d_in: date, pax: Passengers,
                   filters: Filters, cabin: str) -> list[RoundTripQuote] | None:
        """Opciones ida+vuelta (precio total). None = no soportado."""
        return None

    def close(self) -> None:  # pragma: no cover
        pass
