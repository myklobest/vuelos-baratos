"""Ajustes del motor desde variables de entorno (ver .env.example en la raíz)."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

try:
    from dotenv import load_dotenv

    # .env, .env.local en la raíz del proyecto y/o en /worker
    _root = Path(__file__).resolve().parents[2]
    load_dotenv(_root / ".env")
    load_dotenv(_root / ".env.local")
    load_dotenv(_root / "worker" / ".env")
except ImportError:  # python-dotenv es opcional
    pass


def _f(name: str, default: float) -> float:
    try:
        return float(os.getenv(name, default))
    except ValueError:
        return default


def _i(name: str, default: int) -> int:
    try:
        return int(os.getenv(name, default))
    except ValueError:
        return default


@dataclass(frozen=True)
class Settings:
    # Pausas aleatorias entre peticiones (segundos). Sin paralelismo.
    google_delay_min: float = _f("GOOGLE_DELAY_MIN", 4)
    google_delay_max: float = _f("GOOGLE_DELAY_MAX", 8)
    ryanair_delay_min: float = _f("RYANAIR_DELAY_MIN", 2)
    ryanair_delay_max: float = _f("RYANAIR_DELAY_MAX", 4)
    # Presupuesto de consultas a Google por búsqueda (cada consulta = 1 fecha o par de fechas)
    max_google_queries: int = _i("MAX_GOOGLE_QUERIES_PER_SEARCH", 14)
    max_serpapi_queries: int = _i("MAX_SERPAPI_QUERIES_PER_RUN", 2)
    http_timeout: float = _f("HTTP_TIMEOUT", 30)
    # Conexión mínima entre tramos sueltos (self-transfer) en minutos (3h30 por defecto)
    min_connection_minutes: int = _i("MIN_CONNECTION_MINUTES", 210)
    # Recargo estimado por bebé en brazos y tramo en Ryanair (la API solo cotiza adultos)
    ryanair_infant_fee: float = _f("RYANAIR_INFANT_FEE_EUR", 25)
    google_proxy: str | None = os.getenv("GOOGLE_PROXY") or None
    serpapi_key: str | None = os.getenv("SERPAPI_KEY") or None
    top_n: int = _i("TOP_N_DEALS", 5)


settings = Settings()
