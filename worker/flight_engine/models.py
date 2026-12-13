"""Estructuras de datos del motor."""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import date, datetime, timedelta
from typing import Literal

Cabin = Literal["economy", "premium-economy", "business", "first"]


@dataclass(frozen=True)
class Passengers:
    adults: int = 1
    children: int = 0
    child_ages: tuple[int, ...] = ()
    infants_in_seat: int = 0
    infants_on_lap: int = 0

    def __post_init__(self) -> None:
        if self.adults < 1:
            raise ValueError("Se necesita al menos 1 adulto")
        if self.total > 9:
            raise ValueError("Máximo 9 pasajeros")
        if self.infants_on_lap > self.adults:
            raise ValueError("Máximo 1 bebé en brazos por adulto")

    @property
    def total(self) -> int:
        return self.adults + self.children + self.infants_in_seat + self.infants_on_lap

    @property
    def seated(self) -> int:
        return self.adults + self.children + self.infants_in_seat

    def ages_for_children(self) -> list[int]:
        """Edades de niños (para Skyscanner). Si faltan, se asume 5 años."""
        ages = list(self.child_ages)[: self.children]
        return ages + [5] * (self.children - len(ages))

    def label(self) -> str:
        parts = [f"{self.adults} adulto{'s' if self.adults > 1 else ''}"]
        if self.children:
            parts.append(f"{self.children} niño{'s' if self.children > 1 else ''}")
        if self.infants_in_seat or self.infants_on_lap:
            parts.append(f"{self.infants_in_seat + self.infants_on_lap} bebé(s)")
        return " + ".join(parts)


@dataclass(frozen=True)
class Filters:
    """Filtros avanzados. None / vacío = sin restricción (regla de negocio nº 3)."""
    max_stops: int | None = None
    airlines: tuple[str, ...] = ()
    excluded_airlines: tuple[str, ...] = ()
    depart_hour_from: int | None = None
    depart_hour_to: int | None = None

    def hour_ok(self, dt: datetime | None) -> bool:
        if dt is None:
            return True
        lo = 0 if self.depart_hour_from is None else self.depart_hour_from
        hi = 23 if self.depart_hour_to is None else self.depart_hour_to
        return lo <= dt.hour <= hi

    def airline_allowed(self, airlines: list[str], flight_numbers: list[str] | None = None) -> bool:
        if not self.excluded_airlines:
            return True
        excluded = {c.upper() for c in self.excluded_airlines}
        for fn in flight_numbers or []:
            code = fn[:2].upper()
            if code in excluded:
                return False
        for name in airlines or []:
            u = name.upper()
            if u in excluded:
                return False
            if "FR" in excluded and "RYANAIR" in u:
                return False
            if "VY" in excluded and "VUELING" in u:
                return False
            if "IB" in excluded and "IBERIA" in u:
                return False
            if "W6" in excluded and "WIZZ" in u:
                return False
            if "U2" in excluded and "EASYJET" in u:
                return False
        return True


@dataclass(frozen=True)
class HubConfig:
    airports: tuple[str, ...]
    min_days: int = 0
    max_days: int = 5
    return_mode: Literal["via_hub", "direct"] = "via_hub"
    return_max_layover_days: int = 2  # vuelta destino->hub->origen: 0 = mismo día, 1-2 = flexible auto


@dataclass
class SearchSpec:
    """Búsqueda normalizada (equivale a una fila de la tabla `searches`)."""
    name: str
    origins: tuple[str, ...]
    destinations: tuple[str, ...]
    depart_from: date
    depart_to: date
    pax: Passengers
    trip_type: Literal["round_trip", "one_way"] = "round_trip"
    return_by: date | None = None
    min_trip_days: int | None = None
    max_trip_days: int | None = None
    cabin: Cabin = "economy"
    filters: Filters = field(default_factory=Filters)
    hub: HubConfig | None = None
    currency: str = "EUR"
    id: str | None = None

    @staticmethod
    def months_window(months: list[str]) -> tuple[date, date]:
        """['2027-02','2027-04'] -> (2027-02-01, 2027-04-30)."""
        firsts = sorted(date.fromisoformat(m + "-01") if len(m) == 7 else date.fromisoformat(m) for m in months)
        last = firsts[-1]
        nxt = (last.replace(day=28) + timedelta(days=4)).replace(day=1)
        return firsts[0], nxt - timedelta(days=1)


@dataclass
class FlightOption:
    """Una opción de vuelo de solo ida (un tramo) con precio TOTAL para todos los pasajeros."""
    origin: str
    destination: str
    date: date
    price: float
    currency: str
    source: str
    is_estimate: bool = False
    airlines: list[str] = field(default_factory=list)
    stops: int = 0
    departure: datetime | None = None
    arrival: datetime | None = None
    flight_numbers: list[str] = field(default_factory=list)


@dataclass
class RoundTripQuote:
    """Precio total de ida y vuelta para todos los pasajeros (Google: 'desde', vuelta más barata emparejada)."""
    origin: str
    destination: str
    depart_date: date
    return_date: date
    price: float
    currency: str
    source: str
    is_estimate: bool = False
    airlines: list[str] = field(default_factory=list)
    stops: int = 0
    departure: datetime | None = None
    arrival: datetime | None = None


@dataclass
class Link:
    label: str
    url: str


@dataclass
class Leg:
    kind: str  # ida | vuelta | ida_hub | hub_destino | destino_hub | hub_origen | destino_origen
    origin: str
    destination: str
    date: date
    price: float
    source: str
    is_estimate: bool = False
    airlines: list[str] = field(default_factory=list)
    stops: int = 0
    departure: datetime | None = None
    arrival: datetime | None = None
    links: list[Link] = field(default_factory=list)


@dataclass
class Deal:
    total_price: float
    currency: str
    origin: str
    destination: str
    depart_date: date
    return_date: date | None
    legs: list[Leg]
    deep_links: list[Link]
    sources: list[str]
    price_is_estimate: bool = False
    hub: str | None = None
    verdict_tags: list[str] = field(default_factory=list)
    verdict_reason: str | None = None

    @property
    def trip_days(self) -> int | None:
        return (self.return_date - self.depart_date).days if self.return_date else None

    @property
    def total_stops(self) -> int:
        return sum(max(0, int(l.stops or 0)) for l in self.legs)

    @property
    def total_duration_minutes(self) -> int | None:
        total = 0
        any_valid = False
        for l in self.legs:
            if l.departure and l.arrival:
                mins = int((l.arrival - l.departure).total_seconds() // 60)
                if 20 <= mins <= 48 * 60:
                    total += mins
                    any_valid = True
        return total if any_valid else None

    def to_row(self, search_id: str | None, run_id: str, rank: int, is_record: bool = False) -> dict:
        """Fila lista para insertar en la tabla `deals` (Fase 3)."""
        def ser(o):
            if isinstance(o, (date, datetime)):
                return o.isoformat()
            if isinstance(o, dict):
                return {k: ser(v) for k, v in o.items()}
            if isinstance(o, list):
                return [ser(v) for v in o]
            return o

        return {
            "search_id": search_id,
            "run_id": run_id,
            "rank": rank,
            "total_price": round(self.total_price, 2),
            "currency": self.currency,
            "price_is_estimate": self.price_is_estimate,
            "origin": self.origin,
            "destination": self.destination,
            "hub": self.hub,
            "depart_date": self.depart_date.isoformat(),
            "return_date": self.return_date.isoformat() if self.return_date else None,
            "trip_days": self.trip_days,
            "legs": ser([asdict(l) for l in self.legs]),
            "deep_links": [asdict(l) for l in self.deep_links],
            "sources": sorted(set(self.sources)),
            "is_record": is_record,
            "verdict_tags": list(self.verdict_tags),
            "verdict_reason": self.verdict_reason,
            "total_duration_minutes": self.total_duration_minutes,
            "total_stops": self.total_stops,
        }


@dataclass
class RunStats:
    """Contabilidad de un barrido: consultas, errores y bloqueos por proveedor."""
    queries: dict[str, int] = field(default_factory=dict)
    errors: list[str] = field(default_factory=list)
    blocked: set[str] = field(default_factory=set)
    started_at: datetime = field(default_factory=datetime.now)

    def count(self, provider: str) -> None:
        self.queries[provider] = self.queries.get(provider, 0) + 1

    @property
    def total_queries(self) -> int:
        return sum(self.queries.values())

    def status(self, n_results: int) -> str:
        if n_results == 0:
            if self.blocked:
                return "blocked"
            return "error" if self.errors else "empty"
        return "partial" if (self.errors or self.blocked) else "ok"

    def summary(self) -> dict:
        return {
            "queries": dict(self.queries),
            "errors": self.errors[-20:],
            "blocked": sorted(self.blocked),
            "duration_ms": int((datetime.now() - self.started_at).total_seconds() * 1000),
        }
