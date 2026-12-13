"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ExternalLink,
  GitBranch,
  Info,
  Pencil,
  Sparkles,
  Users,
} from "lucide-react";
import type { DealRow, PriceHistoryRow, SearchRow } from "@/types/database";
import {
  formatAlertMode,
  formatDateWindow,
  formatDuration,
  formatEur,
  formatPassengers,
  formatRelativeDateTime,
  formatRunStatus,
  formatShortDate,
} from "@/lib/format";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";

interface SearchDetailClientProps {
  search: SearchRow;
  deals: DealRow[];
  history: PriceHistoryRow[];
  isDemoPreview: boolean;
}

export function SearchDetailClient({
  search: initialSearch,
  deals,
  history,
  isDemoPreview,
}: SearchDetailClientProps) {
  const [search, setSearch] = useState<SearchRow>(initialSearch);
  const [toggling, setToggling] = useState(false);

  const isActive = search.status === "active";
  const runStatus = formatRunStatus(
    search.last_run_status ?? search.last_history_status
  );

  async function handleToggleStatus() {
    const nextStatus = isActive ? "paused" : "active";
    setToggling(true);
    setSearch((prev) => ({ ...prev, status: nextStatus }));
    try {
      const res = await fetch(`/api/searches/${search.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        setSearch((prev) => ({ ...prev, status: search.status }));
      }
    } finally {
      setToggling(false);
    }
  }

  const displayedLowest =
    search.lowest_price_seen ??
    (deals.length > 0 ? deals[0].total_price : null);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Navegación superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al panel
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={toggling}
            onClick={handleToggleStatus}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              isActive
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {isActive ? "Activa (pausar)" : "Pausada (activar)"}
          </button>

          <Link
            href={`/searches/${search.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-100"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar búsqueda
          </Link>
        </div>
      </div>

      {/* Tarjeta resumen */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                {search.name}
              </h1>
              {search.hub_enabled && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                  <GitBranch className="h-3 w-3" />
                  Parada en Hub
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-800">
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs tracking-wider">
                {search.origins.join(" / ")}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
              {search.hub_enabled && search.hub_airports && (
                <>
                  <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs tracking-wider text-amber-900">
                    {search.hub_airports.join(" / ")}
                    {search.hub_min_days !== null || search.hub_max_days !== null
                      ? ` · ${search.hub_min_days ?? 0}–${search.hub_max_days ?? 5} días`
                      : " · 0–5 días (auto)"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                </>
              )}
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs tracking-wider">
                {search.destinations.join(" / ")}
              </span>
              <span className="ml-1 text-xs font-normal text-slate-500">
                · {formatDuration(search)}
              </span>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formatDateWindow(search)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-slate-400" />
                {formatPassengers(search)}
              </span>
              <span>
                Alerta: {formatAlertMode(search.alert_mode, search.max_budget_eur)}
              </span>
              {search.max_stops !== null && (
                <span>
                  Escalas máx.: {search.max_stops === 0 ? "Directo" : search.max_stops}
                </span>
              )}
              {search.airlines && search.airlines.length > 0 && (
                <span>Aerolíneas: {search.airlines.join(", ")}</span>
              )}
              {search.excluded_airlines && search.excluded_airlines.length > 0 && (
                <span>Excluidas: {search.excluded_airlines.join(", ")}</span>
              )}
            </div>

            {search.notes && (
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                {search.notes}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 px-5 py-4 sm:min-w-48 sm:text-right">
            <span className="block text-[11px] font-semibold tracking-wide text-emerald-700 uppercase">
              {isDemoPreview ? "Ejemplo mínimo" : "Mínimo histórico"}
            </span>
            <span className="mt-0.5 block text-3xl font-bold tracking-tight text-emerald-800 tabular-nums">
              {formatEur(displayedLowest, search.currency)}
            </span>
            <span className="mt-1 block text-xs text-emerald-700/80">
              {isDemoPreview
                ? "Pendiente de primer barrido"
                : `Último barrido: ${formatRelativeDateTime(search.last_run_at ?? search.last_checked_at)} (${runStatus.label})`}
            </span>
          </div>
        </div>
      </section>

      {/* Banner de datos de prueba si todavía no ha corrido el worker */}
      {isDemoPreview && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-sm text-sky-900">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
          <div>
            <p className="font-semibold">
              Vista previa con datos de prueba (sin barridos reales todavía)
            </p>
            <p className="mt-0.5 text-xs text-sky-800 sm:text-sm">
              Cuando el worker de Python se conecte en la Fase 3 y ejecute el
              primer barrido para esta búsqueda, este Top 5 y la gráfica se
              sustituirán automáticamente por ofertas e historial reales.
            </p>
          </div>
        </div>
      )}

      {/* Top 5 ofertas más baratas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Top {deals.length} ofertas más baratas
          </h2>
          <span className="text-xs text-slate-500">
            Precio total para todos los pasajeros
          </span>
        </div>

        <div className="space-y-3">
          {deals.map((deal) => {
            const isTop1 = deal.rank === 1;
            const links = Array.isArray(deal.deep_links) ? deal.deep_links : [];
            const legs = Array.isArray(deal.legs) ? deal.legs : [];

            return (
              <article
                key={deal.id}
                className={`rounded-2xl border bg-white p-4 shadow-2xs transition sm:p-5 ${
                  isTop1
                    ? "border-emerald-300 ring-1 ring-emerald-500/15"
                    : "border-slate-200/80"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-lg px-2 text-xs font-bold ${
                          isTop1
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        #{deal.rank}
                      </span>
                      {deal.is_record && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <Sparkles className="h-3 w-3" />
                          Récord
                        </span>
                      )}
                      {Array.isArray(deal.verdict_tags) &&
                        deal.verdict_tags.map((tag) => {
                          const style =
                            tag === "cheapest"
                              ? {
                                  label: "Más barato",
                                  cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
                                }
                              : tag === "best_value"
                                ? {
                                    label: "Mejor equilibrio",
                                    cls: "bg-indigo-50 text-indigo-800 border-indigo-200",
                                  }
                                : tag === "fastest"
                                  ? {
                                      label: "Más corto",
                                      cls: "bg-amber-50 text-amber-800 border-amber-200",
                                    }
                                  : null;
                          if (!style) return null;
                          return (
                            <span
                              key={tag}
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.cls}`}
                            >
                              {style.label}
                            </span>
                          );
                        })}
                      <span className="font-mono text-xs font-semibold text-slate-700">
                        {deal.origin}
                        {deal.hub ? ` → ${deal.hub} → ` : " → "}
                        {deal.destination}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-700">
                      <span className="font-medium">
                        {formatShortDate(deal.depart_date)}
                        {deal.return_date
                          ? ` → ${formatShortDate(deal.return_date)}`
                          : " (solo ida)"}
                      </span>
                      {deal.trip_days !== null && (
                        <span className="text-xs text-slate-500">
                          ({deal.trip_days} días)
                        </span>
                      )}
                      {deal.total_duration_minutes != null &&
                        deal.total_duration_minutes > 0 && (
                          <span className="text-xs text-slate-500">
                            · {Math.floor(deal.total_duration_minutes / 60)}h{" "}
                            {deal.total_duration_minutes % 60}m vuelo
                          </span>
                        )}
                    </div>

                    {deal.verdict_reason && (
                      <p className="text-xs text-slate-600">
                        {deal.verdict_reason}
                      </p>
                    )}

                    {/* Detalle compacto de tramos */}
                    {legs.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {legs.map((leg, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
                          >
                            <strong className="font-mono text-slate-800">
                              {leg.origin}→{leg.destination}
                            </strong>
                            {leg.airlines && leg.airlines.length > 0 && (
                              <span>· {leg.airlines.join("/")}</span>
                            )}
                            {leg.stops !== null && leg.stops !== undefined && (
                              <span>
                                ·{" "}
                                {leg.stops === 0
                                  ? "Directo"
                                  : `${leg.stops} esc.`}
                              </span>
                            )}
                            {leg.price !== null && leg.price !== undefined && (
                              <span className="font-medium text-slate-800 tabular-nums">
                                · {formatEur(leg.price, deal.currency)}
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Precio y botones de enlace directo */}
                  <div className="flex flex-col items-stretch gap-3 border-t border-slate-100 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="flex items-baseline justify-between sm:block sm:text-right">
                      <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                        {formatEur(deal.total_price, deal.currency)}
                      </span>
                      {deal.price_is_estimate && (
                        <span className="ml-1.5 block text-[11px] text-amber-700">
                          estimado* (verificar al abrir)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {links.map((link, idx) => {
                        const isHubMulti = Boolean(deal.hub) || links.length > 1;
                        const label =
                          link.label ||
                          (isHubMulti ? `Tramo ${idx + 1}` : "Abrir vuelo");
                        return (
                          <a
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition sm:flex-initial ${
                              idx === 0
                                ? "bg-slate-900 text-white hover:bg-slate-800"
                                : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                            }`}
                          >
                            <span>{label}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Evolución histórica de precios */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Evolución del precio mínimo
            </h2>
            <p className="text-xs text-slate-500">
              Historial de barridos automáticos y mínimos detectados
            </p>
          </div>
          {isDemoPreview && (
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
              Ejemplo
            </span>
          )}
        </div>

        <PriceHistoryChart history={history} currency={search.currency} />
      </section>
    </div>
  );
}
