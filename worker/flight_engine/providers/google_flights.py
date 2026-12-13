"""Google Flights vía `fast-flights` 3.1.0 (consulta protobuf `tfs`).

Usamos `create_query` de fast-flights para construir la consulta, pero el fetch y el
parseo son propios para:
  * detectar la página de cookies de Google (UE) y responderla con "Rechazar todo",
    igual que haría una persona en el navegador;
  * detectar `/sorry/` (anti-bot) y marcar el proveedor como bloqueado SIN reintentar;
  * tolerar opciones sin precio (el parser oficial de 3.1.0 falla con IndexError).
"""
from __future__ import annotations

import html as htmlmod
import json
import random
import re
import time
from datetime import date, datetime

from fast_flights import FlightQuery, create_query
from fast_flights import Passengers as FFPassengers
from primp import Client
from selectolax.lexbor import LexborHTMLParser

from ..config import settings
from ..models import Filters, FlightOption, Passengers, RoundTripQuote
from .base import Pacer, Provider, ProviderBlocked, ProviderError, log

URL = "https://www.google.com/travel/flights"
CONSENT_SAVE = "https://consent.google.com/save"


def _hm(v) -> tuple[int, int]:
    p = [*(v or []), None, None]
    return (p[0] or 0, p[1] or 0)


def _dt(d, t) -> datetime | None:
    try:
        h, m = _hm(t)
        return datetime(d[0], d[1], d[2], h, m)
    except Exception:
        return None


def parse_results(page: str) -> list[dict]:
    """Extrae opciones {price, airlines, segments[]} del bloque JS `ds:1`. Tolerante a huecos."""
    script = LexborHTMLParser(page).css_first(r"script.ds\:1")
    if script is None:
        raise ProviderError("Respuesta de Google sin datos de vuelos (estructura desconocida)")
    js = script.text()
    data = js.split("data:", 1)[1].rsplit(",", 1)[0]
    if data.endswith("errorHasStatus: true"):
        return []
    payload = json.loads(data)
    out: list[dict] = []
    groups = []
    for idx in (2, 3):  # 2 = "mejores vuelos", 3 = "otros vuelos"
        try:
            if payload[idx] and payload[idx][0]:
                groups.extend(payload[idx][0])
        except (IndexError, TypeError):
            continue
    for k in groups:
        try:
            flight = k[0]
            price = k[1][0][1] if k[1] and k[1][0] and len(k[1][0]) > 1 else None
            if price is None:
                continue
            segs = []
            for s in flight[2]:
                segs.append({
                    "from": s[3], "to": s[6],
                    "departure": _dt(s[20], s[8]), "arrival": _dt(s[21], s[10]),
                    "flight_no": f"{s[22][0]}{s[22][1]}" if len(s) > 22 and s[22] else "",
                })
            out.append({"price": float(price), "airlines": list(flight[1] or []), "segments": segs})
        except (IndexError, TypeError, KeyError):
            continue  # opción malformada: se ignora sin tumbar la consulta
    # deduplicar (mismo vuelo puede aparecer en "mejores" y "otros")
    seen, uniq = set(), []
    for o in sorted(out, key=lambda o: o["price"]):
        key = (o["price"], tuple((s["from"], s["to"], s["departure"]) for s in o["segments"]))
        if key not in seen:
            seen.add(key)
            uniq.append(o)
    return uniq


class GoogleFlightsProvider(Provider):
    name = "google_flights"

    def __init__(self) -> None:
        self.client = Client(impersonate="chrome_145", impersonate_os="macos", referer=True,
                             cookie_store=True, proxy=settings.google_proxy,
                             timeout=settings.http_timeout)
        self.pacer = Pacer(settings.google_delay_min, settings.google_delay_max)
        self._consent_done = False
        self._cache: dict[tuple, list[dict]] = {}

    # ------------------------------------------------------------ fetch
    def _answer_consent(self, page: str):
        """Envía el formulario 'Rechazar todo' de la página de cookies de Google.

        Devuelve la respuesta HTTP (que ya suele redirigir a `continue=...` con los
        resultados de vuelos, evitando una segunda petición innecesaria) o `None`.
        """
        tree = LexborHTMLParser(page)
        forms = [f for f in tree.css("form") if CONSENT_SAVE in (f.attributes.get("action") or "")]
        # Preferir el formulario con set_eom=true ("Rechazar todo"); si cambia el DOM, usar el primero
        preferred = [
            f for f in forms
            if any(
                inp.attributes.get("name") == "set_eom" and inp.attributes.get("value") == "true"
                for inp in f.css("input")
            )
        ]
        for form in (preferred or forms):
            data = {}
            for inp in form.css("input[type='hidden']"):
                name = inp.attributes.get("name")
                if name:
                    data[htmlmod.unescape(name)] = htmlmod.unescape(inp.attributes.get("value") or "")
            if not data:
                continue
            r = self.client.post(CONSENT_SAVE, data=data)
            self._consent_done = r.status_code < 400
            log.info("Google: preferencia de cookies enviada (Rechazar todo) -> HTTP %s", r.status_code)
            if self._consent_done:
                return r
        return None

    def _fetch(self, query) -> list[dict]:
        key = (query.to_str(),)
        if key in self._cache:
            return self._cache[key]
        params = query.params()
        last = "?"
        consent_tried = False
        for attempt in range(4):
            self.pacer.wait()
            try:
                r = self.client.get(URL, params=params)
            except Exception as e:  # timeout / red
                last = type(e).__name__
                time.sleep(2 ** attempt + random.uniform(0, 2))
                continue
            page, final_url = r.text, str(getattr(r, "url", ""))
            if "consent.google.com" in final_url or "<base href=\"https://consent.google.com/\"" in page[:3000]:
                if not consent_tried:
                    consent_tried = True
                    r2 = self._answer_consent(page)
                    if r2 is not None:
                        r = r2
                        page, final_url = r.text, str(getattr(r, "url", ""))
                        if "consent.google.com" in final_url or "<base href=\"https://consent.google.com/\"" in page[:3000]:
                            raise ProviderBlocked("Google: página de consentimiento no resoluble")
                    else:
                        raise ProviderBlocked("Google: página de consentimiento no resoluble")
                else:
                    raise ProviderBlocked("Google: página de consentimiento no resoluble")
            if ("/sorry/" in final_url or "/sgsync" in final_url or r.status_code == 429
                    or "/sorry/index" in page[:5000]):
                raise ProviderBlocked("Google anti-bot (/sorry/, /sgsync o 429)")
            if r.status_code >= 500:
                last = f"HTTP {r.status_code}"
                time.sleep(2 ** attempt + random.uniform(0, 2))
                continue
            if r.status_code >= 400:
                raise ProviderError(f"Google HTTP {r.status_code}")
            res = parse_results(page)
            self._cache[key] = res
            return res
        raise ProviderError(f"Google: {last}")

    # ------------------------------------------------------------ helpers
    @staticmethod
    def _ffpax(p: Passengers) -> FFPassengers:
        return FFPassengers(adults=p.adults, children=p.children,
                            infants_in_seat=p.infants_in_seat, infants_on_lap=p.infants_on_lap)

    @staticmethod
    def _fq(day: date, o: str, d: str, f: Filters, first: bool) -> FlightQuery:
        return FlightQuery(
            date=day.isoformat(), from_airport=o, to_airport=d, max_stops=f.max_stops,
            airlines=list(f.airlines) or None,
            earliest_departure_hour=f.depart_hour_from if first else None,
            latest_departure_hour=f.depart_hour_to if first else None,
        )

    # ------------------------------------------------------------ API
    def one_way(self, origin, dest, day, pax, filters, cabin):
        q = create_query(flights=[self._fq(day, origin, dest, filters, True)], trip="one-way",
                         seat=cabin, passengers=self._ffpax(pax), language="es", currency="EUR")
        out = []
        for o in self._fetch(q):
            segs = o["segments"]
            if not segs:
                continue
            flight_nos = [s["flight_no"] for s in segs if s["flight_no"]]
            if not filters.airline_allowed(o["airlines"], flight_nos):
                continue
            out.append(FlightOption(
                origin=origin, destination=dest, date=day, price=o["price"], currency="EUR",
                source=self.name, airlines=o["airlines"], stops=len(segs) - 1,
                departure=segs[0]["departure"], arrival=segs[-1]["arrival"],
                flight_numbers=flight_nos,
            ))
        return out

    def round_trip(self, origin, dest, d_out, d_in, pax, filters, cabin):
        q = create_query(
            flights=[self._fq(d_out, origin, dest, filters, True), self._fq(d_in, dest, origin, filters, False)],
            trip="round-trip", seat=cabin, passengers=self._ffpax(pax), language="es", currency="EUR")
        out = []
        for o in self._fetch(q):
            segs = o["segments"]
            if not segs:
                continue
            flight_nos = [s["flight_no"] for s in segs if s["flight_no"]]
            if not filters.airline_allowed(o["airlines"], flight_nos):
                continue
            out.append(RoundTripQuote(
                origin=origin, destination=dest, depart_date=d_out, return_date=d_in, price=o["price"],
                currency="EUR", source=self.name, airlines=o["airlines"], stops=len(segs) - 1,
                departure=segs[0]["departure"], arrival=segs[-1]["arrival"],
            ))
        return out
