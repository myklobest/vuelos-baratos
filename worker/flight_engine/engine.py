"""Orquestación del barrido.

Dos estrategias:

1) Ida/vuelta flexible (`_round_trip`):
   a. Calendario Ryanair (1 petición por mes y sentido) si la ruta es de Ryanair -> todas las
      combinaciones salida/vuelta se emparejan en local gratis.
   b. Google Flights con MUESTREO INTELIGENTE: exploración repartida por la ventana (distintos
      días de la semana y duraciones) + refinamiento alrededor de los mejores precios (±1/2/3/7
      días, otras duraciones) hasta agotar el presupuesto de consultas.

2) Ruta con Hub (`_hub`): origen -> hub (estancia) -> destino -> [hub] -> origen, con tramos
   independientes. Los tramos Ryanair se resuelven con su calendario mensual; los demás se
   consultan en Google por fecha SOLO cuando pueden mejorar el Top N (búsqueda tipo
   branch-and-bound): se ordenan los itinerarios por cota inferior y se consulta el tramo que
   falta del más prometedor, parando cuando ninguna combinación pendiente puede mejorar el Top N.

Robustez: cada llamada a proveedor está aislada; un error en una fecha se registra y el barrido
continúa. Un bloqueo (403/409/429//sorry/) desactiva ese proveedor para el resto del barrido.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field
from datetime import date, timedelta
from itertools import product
from typing import Any, Callable

from .config import Settings, settings as default_settings
from .dates import (clamp_future, daterange, month_starts, neighbours, round_trip_candidates,
                    spread_sample)
from .links import google_flights_url, ryanair_url, skyscanner_url
from .models import (Deal, FlightOption, Leg, Link, RoundTripQuote, RunStats, SearchSpec)
from .providers import (GoogleFlightsProvider, Provider, ProviderBlocked, ProviderError,
                        RyanairProvider, SerpApiProvider)
from .verdict import assign_verdicts

log = logging.getLogger("flight_engine")
FAILED = object()
DEFAULT_MIN_DAYS, DEFAULT_MAX_DAYS = 3, 14  # si el usuario no indica duración


@dataclass
class SearchResult:
    spec: SearchSpec
    deals: list[Deal]
    stats: RunStats
    notes: list[str] = field(default_factory=list)

    @property
    def status(self) -> str:
        return self.stats.status(len(self.deals))

    @property
    def best(self) -> Deal | None:
        return self.deals[0] if self.deals else None


class FlightEngine:
    def __init__(self, cfg: Settings | None = None, ryanair: Provider | None = None,
                 google: Provider | None = None, serpapi: Provider | None = None) -> None:
        self.cfg = cfg or default_settings
        self.ryanair = ryanair or RyanairProvider()
        self.google = google or GoogleFlightsProvider()
        self.serpapi = serpapi or (SerpApiProvider(self.cfg.serpapi_key) if self.cfg.serpapi_key else None)

    def close(self) -> None:
        for p in (self.ryanair, self.google, self.serpapi):
            if p:
                try:
                    p.close()
                except Exception:
                    pass

    # ================================================================ llamadas seguras
    def _call(self, stats: RunStats, provider: Provider | None, fn: Callable[[], Any], what: str) -> Any:
        """Ejecuta una llamada aislando errores. Devuelve FAILED si falla o el proveedor está bloqueado."""
        if provider is None or provider.name in stats.blocked:
            return FAILED
        stats.count(provider.name)
        try:
            return fn()
        except ProviderBlocked as e:
            stats.blocked.add(provider.name)
            stats.errors.append(f"[{provider.name}] BLOQUEADO en {what}: {e}")
            log.warning("%s bloqueado (%s): se desactiva en este barrido", provider.name, e)
        except ProviderError as e:
            stats.errors.append(f"[{provider.name}] {what}: {e}")
            log.warning("Fallo %s en %s: %s (se continúa)", provider.name, what, e)
        except Exception as e:  # nunca tumbar el barrido
            stats.errors.append(f"[{provider.name}] {what}: inesperado {type(e).__name__}: {e}")
            log.exception("Error inesperado en %s %s", provider.name, what)
        return FAILED

    def _google_available(self, stats: RunStats) -> bool:
        if self.google.name not in stats.blocked:
            return True
        return bool(self.serpapi) and self.serpapi.name not in stats.blocked

    def _google_like(self, stats: RunStats, method: str, *args, what: str) -> Any:
        """Google directo y, si está bloqueado, SerpApi (si hay clave)."""
        res = self._call(stats, self.google, lambda: getattr(self.google, method)(*args), what)
        if res is FAILED and self.google.name in stats.blocked and self.serpapi:
            res = self._call(stats, self.serpapi, lambda: getattr(self.serpapi, method)(*args), what)
        return res

    def _ryanair_calendar(self, stats: RunStats, spec: SearchSpec, o: str, d: str,
                          start: date, end: date) -> dict[date, FlightOption]:
        if spec.cabin != "economy":
            return {}
        out: dict[date, FlightOption] = {}
        for m in month_starts(start, end):
            res = self._call(stats, self.ryanair,
                             lambda m=m: self.ryanair.calendar_one_way(o, d, m, spec.pax, spec.filters),
                             f"calendario {o}-{d} {m:%Y-%m}")
            if res is FAILED or res is None:
                if self.ryanair.name in stats.blocked:
                    break
                continue
            out.update({k: v for k, v in res.items() if start <= k <= end})
        return out

    # ================================================================ entrada
    def run(self, spec: SearchSpec) -> SearchResult:
        log.info("=== Barrido: %s ===", spec.name)
        if spec.hub:
            return self._hub(spec)
        if spec.trip_type == "one_way":
            return self._one_way(spec)
        return self._round_trip(spec)

    # ================================================================ ida y vuelta flexible
    def _round_trip(self, spec: SearchSpec) -> SearchResult:
        stats, notes = RunStats(), []
        dep_from = clamp_future(spec.depart_from)
        dep_to = spec.depart_to
        min_d = spec.min_trip_days if spec.min_trip_days is not None else DEFAULT_MIN_DAYS
        max_d = spec.max_trip_days if spec.max_trip_days is not None else max(min_d, DEFAULT_MAX_DAYS)
        pairs = [(o, d) for o in spec.origins for d in spec.destinations if o != d]
        found: dict[tuple, Deal] = {}

        def keep(deal: Deal) -> None:
            k = (deal.origin, deal.destination, deal.depart_date, deal.return_date)
            if k not in found or deal.total_price < found[k].total_price:
                found[k] = deal

        google_budget = self.cfg.max_google_queries
        per_pair = max(3, google_budget // max(len(pairs), 1))

        for o, d in pairs:
            cands = round_trip_candidates(dep_from, dep_to, min_d, max_d, spec.return_by)
            if not cands:
                notes.append(f"{o}-{d}: sin combinaciones de fechas válidas")
                continue

            # --- a) Calendario Ryanair (gratis y completo) ---
            seeds: list[tuple[date, int]] = []
            out_cal = self._ryanair_calendar(stats, spec, o, d, dep_from, dep_to)
            if out_cal:
                back_cal = self._ryanair_calendar(stats, spec, d, o, dep_from + timedelta(days=min_d),
                                                  dep_to + timedelta(days=max_d))
                pairs_rf = []
                for dep, k in cands:
                    ret = dep + timedelta(days=k)
                    if dep in out_cal and ret in back_cal:
                        pairs_rf.append((out_cal[dep].price + back_cal[ret].price, dep, k))
                pairs_rf.sort()
                for total, dep, k in pairs_rf[: self.cfg.top_n]:
                    keep(self._deal_from_ryanair_rt(spec, out_cal[dep], back_cal[dep + timedelta(days=k)]))
                seeds = [(dep, k) for _, dep, k in pairs_rf[:2]]
                notes.append(f"{o}-{d}: Ryanair cubre la ruta ({len(pairs_rf)} combinaciones emparejadas en local)")
            else:
                notes.append(f"{o}-{d}: no es ruta Ryanair -> Google Flights con muestreo")

            # --- b) Google Flights con muestreo inteligente ---
            budget = min(per_pair, google_budget)
            used = self._sample_google_rt(stats, spec, o, d, cands, min_d, max_d, seeds, budget, keep)
            google_budget -= used
            notes.append(f"{o}-{d}: {used} consultas Google de {len(cands)} combinaciones posibles")

        deals = sorted(found.values(), key=lambda x: x.total_price)[: self.cfg.top_n]
        assign_verdicts(deals)
        return SearchResult(spec, deals, stats, notes)

    def _sample_google_rt(self, stats, spec, o, d, cands, min_d, max_d, seeds, budget, keep) -> int:
        valid, tried, results = set(cands), set(), {}
        used = 0

        def evaluate(pt: tuple[date, int]) -> None:
            nonlocal used
            tried.add(pt)
            dep, k = pt
            ret = dep + timedelta(days=k)
            used += 1
            res = self._google_like(stats, "round_trip", o, d, dep, ret, spec.pax, spec.filters, spec.cabin,
                                    what=f"ida/vuelta {o}-{d} {dep}->{ret}")
            if res is FAILED or not res:
                return
            best = min(res, key=lambda q: q.price)
            results[pt] = best.price
            keep(self._deal_from_rt_quote(spec, best))
            log.info("  %s %s->%s (%dd): %.0f € [%s]", f"{o}-{d}", dep, ret, k, best.price, ",".join(best.airlines))

        n_explore = max(2, round(budget * 0.55))
        queue = seeds + spread_sample(cands, n_explore, min_d, max_d)
        for pt in queue:
            if used >= budget or not self._google_available(stats):
                break
            if pt in valid and pt not in tried:
                evaluate(pt)

        while used < budget and self._google_available(stats):
            nxt = None
            for best in sorted(results, key=results.get)[:3]:
                nxt = next((nb for nb in neighbours(best, min_d, max_d) if nb in valid and nb not in tried), None)
                if nxt:
                    break
            if nxt is None:
                remaining = [c for c in cands if c not in tried]
                if not remaining:
                    break
                nxt = remaining[len(remaining) // 2]
            evaluate(nxt)
        return used

    # ================================================================ solo ida
    def _one_way(self, spec: SearchSpec) -> SearchResult:
        stats, notes, deals = RunStats(), [], []
        dep_from = clamp_future(spec.depart_from)
        days = daterange(dep_from, spec.depart_to)
        pairs = [(o, d) for o in spec.origins for d in spec.destinations if o != d]
        budget = self.cfg.max_google_queries
        for o, d in pairs:
            cal = self._ryanair_calendar(stats, spec, o, d, dep_from, spec.depart_to)
            for opt in cal.values():
                deals.append(self._deal_one_way(spec, opt))
            n = max(1, budget // max(len(pairs), 1))
            sample = [x for x, _ in spread_sample([(x, 0) for x in days], n, 0, 0)]
            for day in sample:
                if not self._google_available(stats):
                    break
                res = self._google_like(stats, "one_way", o, d, day, spec.pax, spec.filters, spec.cabin,
                                        what=f"ida {o}-{d} {day}")
                if res is not FAILED and res:
                    deals.append(self._deal_one_way(spec, min(res, key=lambda x: x.price)))
        uniq: dict[tuple, Deal] = {}
        for x in deals:
            k = (x.origin, x.destination, x.depart_date)
            if k not in uniq or x.total_price < uniq[k].total_price:
                uniq[k] = x
        deals = sorted(uniq.values(), key=lambda x: x.total_price)[: self.cfg.top_n]
        assign_verdicts(deals)
        return SearchResult(spec, deals, stats, notes)

    # ================================================================ ruta con Hub
    def _hub(self, spec: SearchSpec) -> SearchResult:
        stats, notes = RunStats(), []
        hub = spec.hub
        assert hub is not None
        dep_from = clamp_future(spec.depart_from)
        dep_to = spec.depart_to
        min_trip = spec.min_trip_days or 0
        max_trip = spec.max_trip_days or (hub.max_days + 14)
        last_day = spec.return_by or (dep_to + timedelta(days=max_trip))
        min_conn = timedelta(minutes=self.cfg.min_connection_minutes)
        via_hub = spec.trip_type == "round_trip" and hub.return_mode == "via_hub"
        direct_back = spec.trip_type == "round_trip" and hub.return_mode == "direct"

        # ---------- 1) Enumerar itinerarios: lista de (ruta, fecha) por tramo ----------
        itins: list[tuple[tuple[str, str, str], tuple[tuple[tuple[str, str], date], ...]]] = []
        for o, h, d in product(spec.origins, hub.airports, spec.destinations):
            if len({o, h, d}) < 3:
                continue
            for d1 in daterange(dep_from, dep_to):
                for s1 in range(hub.min_days, hub.max_days + 1):
                    d2 = d1 + timedelta(days=s1)
                    if spec.trip_type == "one_way":
                        itins.append(((o, h, d), (((o, h), d1), ((h, d), d2))))
                        continue
                    for s2 in range(1, max_trip + 1):
                        d3 = d2 + timedelta(days=s2)
                        backs = ([d3 + timedelta(days=r) for r in range(hub.return_max_layover_days + 1)]
                                 if via_hub else [d3])
                        for d4 in backs:
                            total = (d4 - d1).days
                            if d4 > last_day or total < min_trip or total > max_trip:
                                continue
                            if via_hub:
                                legs = (((o, h), d1), ((h, d), d2), ((d, h), d3), ((h, o), d4))
                            else:
                                legs = (((o, h), d1), ((h, d), d2), ((d, o), d3))
                            itins.append(((o, h, d), legs))
        if not itins:
            notes.append("Sin itinerarios válidos con esas fechas/estancias")
            return SearchResult(spec, [], stats, notes)

        route_dates: dict[tuple[str, str], set[date]] = {}
        for _, legs in itins:
            for r, day in legs:
                route_dates.setdefault(r, set()).add(day)
        notes.append(f"{len(itins)} combinaciones de fechas posibles sobre {len(route_dates)} tramos")

        # ---------- 2) Tramos Ryanair por calendario mensual (barato y completo) ----------
        known: dict[tuple[tuple[str, str], date], list[FlightOption]] = {}
        route_source: dict[tuple[str, str], str] = {}
        route_floor: dict[tuple[str, str], float] = {}
        for r, days in route_dates.items():
            cal = self._ryanair_calendar(stats, spec, r[0], r[1], min(days), max(days))
            if cal:
                route_source[r] = "ryanair"
                for day in days:
                    if day in cal:
                        known[(r, day)] = [cal[day]]
                route_floor[r] = min(o.price for o in cal.values())
                notes.append(f"{r[0]}->{r[1]}: Ryanair ({len(cal)} días con tarifa)")
            else:
                route_source[r] = "google"
                notes.append(f"{r[0]}->{r[1]}: no Ryanair -> Google Flights por fecha")

        # ---------- 3) Branch-and-bound sobre los tramos que faltan ----------
        budget, used = self.cfg.max_google_queries, 0
        top_n = self.cfg.top_n

        def lb_price(key) -> float:
            if key in known:
                return min((x.price for x in known[key]), default=float("inf"))
            seen = route_floor.get(key[0])
            return 0.0 if seen is None else seen * 0.85  # heurística optimista

        while True:
            complete: list[tuple[float, Any]] = []
            pending: list[tuple[float, Any, list]] = []
            for it in itins:
                _, legs = it
                missing = [k for k in legs if k not in known]
                if any(k in known and not known[k] for k in legs):
                    continue  # algún tramo sin vuelos ese día
                if not missing:
                    best = self._best_chain([known[k] for k in legs], min_conn)
                    if best:
                        complete.append((best[0], it))
                else:
                    pending.append((sum(lb_price(k) for k in legs), it, missing))
            complete.sort(key=lambda x: x[0])
            cutoff = complete[top_n - 1][0] if len(complete) >= top_n else float("inf")
            pending.sort(key=lambda x: x[0])
            if not pending or pending[0][0] >= cutoff:
                notes.append("Top garantizado: ninguna combinación pendiente puede mejorarlo")
                break
            if used >= budget:
                notes.append(f"Presupuesto Google agotado ({used} consultas); quedan {len(pending)} combinaciones sin evaluar")
                break
            if not self._google_available(stats):
                notes.append("Google no disponible (bloqueado): resultado parcial")
                break
            key = pending[0][2][0]
            (o, d), day = key
            used += 1
            res = self._google_like(stats, "one_way", o, d, day, spec.pax, spec.filters, spec.cabin,
                                    what=f"tramo {o}-{d} {day}")
            if res is FAILED:
                known[key] = []  # no reintentar en este barrido; se registra en stats.errors
                continue
            opts = sorted(res, key=lambda x: x.price)[:10]
            known[key] = opts
            if opts:
                route_floor[key[0]] = min(route_floor.get(key[0], opts[0].price), opts[0].price)
                log.info("  tramo %s-%s %s: desde %.0f € [%s]", o, d, day, opts[0].price, ",".join(opts[0].airlines))
            else:
                log.info("  tramo %s-%s %s: sin vuelos", o, d, day)
        notes.append(f"{used} consultas Google en tramos sueltos")

        # ---------- 4) Construir Top N ----------
        deals = []
        for cost, (trio, legs) in complete[: top_n * 3]:
            best = self._best_chain([known[k] for k in legs], min_conn)
            if best:
                deals.append(self._deal_hub(spec, trio, best[1], via_hub, direct_back))
        uniq: dict[tuple, Deal] = {}
        for x in deals:
            k = tuple((l.origin, l.date, l.departure) for l in x.legs)
            uniq.setdefault(k, x)
        deals = sorted(uniq.values(), key=lambda x: x.total_price)[:top_n]
        assign_verdicts(deals)
        return SearchResult(spec, deals, stats, notes)

    @staticmethod
    def _best_chain(options_per_leg: list[list[FlightOption]], min_conn: timedelta):
        """Elige una opción por tramo minimizando el total y respetando conexión mínima entre tramos
        (la salida del siguiente debe ser >= llegada del anterior + min_conn cuando hay horas)."""
        # DP: por cada opción del tramo actual, mejor (coste, camino)
        prev: list[tuple[float, list[FlightOption]]] = [(o.price, [o]) for o in options_per_leg[0]]
        for opts in options_per_leg[1:]:
            cur = []
            for o in opts:
                best = None
                for cost, path in prev:
                    a = path[-1].arrival
                    if a and o.departure and o.departure < a + min_conn:
                        continue
                    if not o.departure and o.date < path[-1].date:
                        continue
                    if best is None or cost < best[0]:
                        best = (cost, path)
                if best:
                    cur.append((best[0] + o.price, best[1] + [o]))
            prev = cur
            if not prev:
                return None
        return min(prev, key=lambda x: x[0]) if prev else None

    # ================================================================ construcción de ofertas
    def _leg_links(self, spec: SearchSpec, opt: FlightOption) -> list[Link]:
        links = []
        if opt.source == "ryanair":
            links.append(Link("Ryanair", ryanair_url(opt.origin, opt.destination, opt.date, None, spec.pax)))
        links.append(Link("Google Flights", google_flights_url(opt.origin, opt.destination, opt.date, None,
                                                               spec.pax, spec.cabin)))
        links.append(Link("Skyscanner", skyscanner_url(opt.origin, opt.destination, opt.date, None, spec.pax,
                                                       spec.cabin)))
        return links

    def _leg(self, spec: SearchSpec, kind: str, o: FlightOption) -> Leg:
        return Leg(kind=kind, origin=o.origin, destination=o.destination, date=o.date, price=o.price,
                   source=o.source, is_estimate=o.is_estimate, airlines=o.airlines, stops=o.stops,
                   departure=o.departure, arrival=o.arrival, links=self._leg_links(spec, o))

    def _deal_from_rt_quote(self, spec: SearchSpec, q: RoundTripQuote) -> Deal:
        links = [
            Link("Google Flights (ida y vuelta)", google_flights_url(q.origin, q.destination, q.depart_date,
                                                                     q.return_date, spec.pax, spec.cabin)),
            Link("Skyscanner", skyscanner_url(q.origin, q.destination, q.depart_date, q.return_date, spec.pax,
                                              spec.cabin)),
        ]
        leg = Leg(kind="ida_vuelta", origin=q.origin, destination=q.destination, date=q.depart_date,
                  price=q.price, source=q.source, is_estimate=q.is_estimate, airlines=q.airlines,
                  stops=q.stops, departure=q.departure, arrival=q.arrival, links=links)
        return Deal(total_price=q.price, currency=q.currency, origin=q.origin, destination=q.destination,
                    depart_date=q.depart_date, return_date=q.return_date, legs=[leg], deep_links=links,
                    sources=[q.source], price_is_estimate=q.is_estimate)

    def _deal_from_ryanair_rt(self, spec: SearchSpec, out: FlightOption, back: FlightOption) -> Deal:
        links = [
            Link("Ryanair (ida y vuelta)", ryanair_url(out.origin, out.destination, out.date, back.date, spec.pax)),
            Link("Google Flights (ida y vuelta)", google_flights_url(out.origin, out.destination, out.date,
                                                                     back.date, spec.pax, spec.cabin)),
        ]
        return Deal(total_price=round(out.price + back.price, 2), currency="EUR", origin=out.origin,
                    destination=out.destination, depart_date=out.date, return_date=back.date,
                    legs=[self._leg(spec, "ida", out), self._leg(spec, "vuelta", back)], deep_links=links,
                    sources=["ryanair"], price_is_estimate=out.is_estimate or back.is_estimate)

    def _deal_one_way(self, spec: SearchSpec, o: FlightOption) -> Deal:
        leg = self._leg(spec, "ida", o)
        return Deal(total_price=o.price, currency=o.currency, origin=o.origin, destination=o.destination,
                    depart_date=o.date, return_date=None, legs=[leg], deep_links=leg.links,
                    sources=[o.source], price_is_estimate=o.is_estimate)

    def _deal_hub(self, spec: SearchSpec, trio: tuple[str, str, str], chain: list[FlightOption],
                  via_hub: bool, direct_back: bool) -> Deal:
        o, h, d = trio
        kinds = (["origen_hub", "hub_destino", "destino_hub", "hub_origen"] if via_hub
                 else ["origen_hub", "hub_destino", "destino_origen"] if direct_back
                 else ["origen_hub", "hub_destino"])
        legs = [self._leg(spec, k, opt) for k, opt in zip(kinds, chain)]
        deep: list[Link] = []
        if via_hub:
            a, b, c, e = chain
            # Enlace 1: origen <-> hub (ida y vuelta)
            deep.append(Link(f"1) {o} ⇄ {h} · Google Flights",
                             google_flights_url(o, h, a.date, e.date, spec.pax, spec.cabin)))
            # Enlace 2: hub <-> destino (ida y vuelta), Ryanair si ambos tramos son Ryanair
            if b.source == "ryanair" and c.source == "ryanair":
                deep.append(Link(f"2) {h} ⇄ {d} · Ryanair", ryanair_url(h, d, b.date, c.date, spec.pax)))
            else:
                deep.append(Link(f"2) {h} ⇄ {d} · Google Flights",
                                 google_flights_url(h, d, b.date, c.date, spec.pax, spec.cabin)))
        else:
            for i, (leg, opt) in enumerate(zip(legs, chain), 1):
                deep.append(Link(f"{i}) {opt.origin} → {opt.destination} · {leg.links[0].label}", leg.links[0].url))
        return Deal(total_price=round(sum(x.price for x in chain), 2), currency="EUR", origin=o,
                    destination=d, hub=h, depart_date=chain[0].date,
                    return_date=chain[-1].date if len(chain) > 2 else None, legs=legs, deep_links=deep,
                    sources=sorted({x.source for x in chain}),
                    price_is_estimate=any(x.is_estimate for x in chain))
