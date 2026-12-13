"""Cliente REST ligero para Supabase (PostgREST con `service_role`).

Usa `httpx` directamente para evitar dependencias pesadas y funcionar en cualquier versión
de Python (incluido 3.15 local y 3.12 en GitHub Actions).
"""
from __future__ import annotations

import os
from datetime import date, timedelta
from typing import Any

import httpx

from .models import Filters, HubConfig, Passengers, SearchSpec


class SupabaseError(RuntimeError):
    """Error al comunicarse con Supabase PostgREST."""


def get_supabase_credentials() -> tuple[str, str]:
    url = (os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL") or "").strip().rstrip("/")
    key = (os.getenv("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
    if not url or not key:
        raise SupabaseError(
            "Faltan SUPABASE_URL (o NEXT_PUBLIC_SUPABASE_URL) y SUPABASE_SERVICE_ROLE_KEY en .env / .env.local"
        )
    return url, key


class SupabaseRestClient:
    def __init__(self, url: str | None = None, service_key: str | None = None, timeout: float = 30.0) -> None:
        if not url or not service_key:
            url, service_key = get_supabase_credentials()
        self.base_url = f"{url.rstrip('/')}/rest/v1"
        self.client = httpx.Client(
            base_url=self.base_url,
            headers={
                "apikey": service_key,
                "Authorization": f"Bearer {service_key}",
                "Content-Type": "application/json",
            },
            timeout=timeout,
        )

    def close(self) -> None:
        self.client.close()

    def _check(self, r: httpx.Response, action: str) -> Any:
        if r.status_code >= 400:
            raise SupabaseError(f"{action} -> HTTP {r.status_code}: {r.text[:400]}")
        if not r.text.strip():
            return None
        return r.json()

    def fetch_searches(self, search_id: str | None = None) -> list[dict[str, Any]]:
        params: dict[str, str] = {"select": "*", "order": "created_at.asc"}
        if search_id:
            params["id"] = f"eq.{search_id}"
        else:
            params["status"] = "eq.active"
        r = self.client.get("/searches", params=params)
        data = self._check(r, "fetch_searches")
        return list(data or [])

    def insert_deals(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if not rows:
            return []
        r = self.client.post(
            "/deals",
            json=rows,
            headers={"Prefer": "return=representation"},
        )
        data = self._check(r, "insert_deals")
        return list(data or [])

    def mark_deals_notified(self, deal_ids: list[str], notified_at_iso: str) -> None:
        if not deal_ids:
            return
        ids_csv = ",".join(deal_ids)
        r = self.client.patch(
            "/deals",
            params={"id": f"in.({ids_csv})"},
            json={"notified": True, "notified_at": notified_at_iso},
            headers={"Prefer": "return=minimal"},
        )
        self._check(r, "mark_deals_notified")

    def insert_price_history(self, row: dict[str, Any]) -> dict[str, Any] | None:
        r = self.client.post(
            "/price_history",
            json=row,
            headers={"Prefer": "return=representation"},
        )
        data = self._check(r, "insert_price_history")
        return data[0] if isinstance(data, list) and data else data

    def update_search(self, search_id: str, patch: dict[str, Any]) -> None:
        r = self.client.patch(
            "/searches",
            params={"id": f"eq.{search_id}"},
            json=patch,
            headers={"Prefer": "return=minimal"},
        )
        self._check(r, f"update_search({search_id})")


def row_to_search_spec(row: dict[str, Any]) -> SearchSpec:
    """Convierte una fila de `public.searches` en un `SearchSpec` del motor."""
    date_mode = row.get("date_mode") or "months"
    if date_mode == "months":
        months = [str(m)[:10] for m in (row.get("flex_months") or []) if m]
        if not months:
            today = date.today() + timedelta(days=14)
            depart_from, depart_to = today, today + timedelta(days=30)
        else:
            depart_from, depart_to = SearchSpec.months_window(months)
    else:
        depart_from = date.fromisoformat(str(row["depart_from"])[:10])
        depart_to = date.fromisoformat(str(row["depart_to"])[:10])

    return_by = date.fromisoformat(str(row["return_by"])[:10]) if row.get("return_by") else None

    pax = Passengers(
        adults=int(row.get("adults") or 1),
        children=int(row.get("children") or 0),
        child_ages=tuple(int(a) for a in (row.get("child_ages") or [])),
        infants_in_seat=int(row.get("infants_in_seat") or 0),
        infants_on_lap=int(row.get("infants_on_lap") or 0),
    )

    filters = Filters(
        max_stops=int(row["max_stops"]) if row.get("max_stops") is not None else None,
        airlines=tuple(str(a).upper() for a in (row.get("airlines") or [])),
        excluded_airlines=tuple(str(a).upper() for a in (row.get("excluded_airlines") or [])),
        depart_hour_from=int(row["depart_hour_from"]) if row.get("depart_hour_from") is not None else None,
        depart_hour_to=int(row["depart_hour_to"]) if row.get("depart_hour_to") is not None else None,
    )

    hub: HubConfig | None = None
    if row.get("hub_enabled") and row.get("hub_airports"):
        # Modo Hub flexible: vacíos -> 0..5 días en ida y 0..2 días en vuelta
        raw_min = row.get("hub_min_days")
        raw_max = row.get("hub_max_days")
        raw_ret = row.get("hub_return_max_layover_days")

        hub_min = 0 if raw_min is None else int(raw_min)
        hub_max = max(hub_min, 5) if raw_max is None else int(raw_max)
        ret_layover = 2 if raw_ret is None else int(raw_ret)

        hub = HubConfig(
            airports=tuple(str(a).upper() for a in row["hub_airports"]),
            min_days=hub_min,
            max_days=hub_max,
            return_mode=row.get("hub_return_mode") or "via_hub",
            return_max_layover_days=ret_layover,
        )

    return SearchSpec(
        id=str(row["id"]),
        name=str(row["name"]),
        origins=tuple(str(o).upper() for o in (row.get("origins") or [])),
        destinations=tuple(str(d).upper() for d in (row.get("destinations") or [])),
        depart_from=depart_from,
        depart_to=depart_to,
        return_by=return_by,
        trip_type=row.get("trip_type") or "round_trip",
        min_trip_days=int(row["min_trip_days"]) if row.get("min_trip_days") is not None else None,
        max_trip_days=int(row["max_trip_days"]) if row.get("max_trip_days") is not None else None,
        pax=pax,
        cabin=row.get("cabin") or "economy",
        filters=filters,
        hub=hub,
        currency=str(row.get("currency") or "EUR").strip(),
    )
