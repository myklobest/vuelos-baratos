"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BellRing,
  Calendar,
  Clock,
  GitBranch,
  Info,
  Pause,
  Pencil,
  Play,
  Trophy,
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
  resolveRunStatus,
} from "@/lib/format";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { RouteLine } from "@/components/RouteLine";
import { DealCard } from "@/components/DealCard";
import { ScanButton } from "@/components/ScanButton";

interface SearchDetailClientProps {
  search: SearchRow;
  deals: DealRow[];
  history: PriceHistoryRow[];
  isDemoPreview: boolean;
}

const TONE_DOT: Record<string, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  slate: "bg-slate-400",
};

export function SearchDetailClient({
  search: initialSearch,
  deals,
  history,
  isDemoPreview,
}: SearchDetailClientProps) {
  const [search, setSearch] = useState<SearchRow>(initialSearch);
  const [toggling, setToggling] = useState(false);

  // Tras router.refresh() (polling de "Buscar ahora") llegan props nuevas
  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  const isActive = search.status === "active";
  const latestRun = history.length > 0 ? history[history.length - 1] : null;
  const runStatus = resolveRunStatus(search, {
    hasDeals: !isDemoPreview && (deals.length > 0 || search.lowest_price_seen !== null),
    dealsFoundAt: deals[0]?.found_at ?? search.lowest_price_seen_at ?? null,
    dealsAreLatest: Boolean(latestRun && deals[0] && latestRun.run_id === deals[0].run_id),
  });
  const paxCount =
    search.adults + search.children + search.infants_in_seat + search.infants_on_lap;

  async function handleToggleStatus() {
    const prevStatus = search.status;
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
        setSearch((prev) => ({ ...prev, status: prevStatus }));
      }
    } finally {
      setToggling(false);
    }
  }

  const displayedLowest =
    search.lowest_price_seen ?? (deals.length > 0 ? deals[0].total_price : null);

  const hubDays =
    search.hub_min_days !== null || search.hub_max_days !== null
      ? `${search.hub_min_days ?? 0}–${search.hub_max_days ?? 5} días`
      : "0–5 días";

  const routeStops = [
    { code: search.origins.join("/"), caption: "Origen" },
    ...(search.hub_enabled && search.hub_airports && search.hub_airports.length > 0
      ? [{ code: search.hub_airports.join("/"), hub: true, caption: `Hub · ${hubDays}` }]
      : []),
    { code: search.destinations.join("/"), caption: formatDuration(search) },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-5 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:px-6 sm:py-8">
      {/* Navegación superior */}
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl py-1.5 pr-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Panel
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={toggling}
            onClick={handleToggleStatus}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition active:scale-95 ${
              isActive
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white/60 text-slate-600"
            }`}
          >
            {isActive ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isActive ? "Activa" : "Pausada"}
          </button>

          <Link
            href={`/searches/${search.id}/edit`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white/60 px-3 text-xs font-semibold text-slate-700 transition hover:text-slate-900 active:scale-95"
          >
            <Pencil className="h-3.5 w-3.5" />
            Editar
          </Link>
        </div>
      </div>

      {/* Tarjeta resumen (boarding pass principal) */}
      <section className="glass animate-fade-up overflow-hidden rounded-3xl">
        <div className="space-y-5 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {search.name}
            </h1>
            {search.hub_enabled && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                <GitBranch className="h-3 w-3" />
                Parada en Hub
              </span>
            )}
          </div>

          <div className="pt-1">
            <RouteLine stops={routeStops} size="lg" />
          </div>

          <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
            <Chip icon={<Calendar className="h-3.5 w-3.5" />}>{formatDateWindow(search)}</Chip>
            <Chip icon={<Users className="h-3.5 w-3.5" />}>{formatPassengers(search)}</Chip>
            <Chip icon={<BellRing className="h-3.5 w-3.5" />}>
              {formatAlertMode(search.alert_mode, search.max_budget_eur)}
            </Chip>
            {search.max_stops !== null && (
              <Chip>Escalas máx.: {search.max_stops === 0 ? "Directo" : search.max_stops}</Chip>
            )}
            {search.airlines && search.airlines.length > 0 && (
              <Chip>Aerolíneas: {search.airlines.join(", ")}</Chip>
            )}
            {search.excluded_airlines && search.excluded_airlines.length > 0 && (
              <Chip>Excluidas: {search.excluded_airlines.join(", ")}</Chip>
            )}
          </div>

          {search.notes && (
            <p className="rounded-2xl bg-slate-100/70 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
              {search.notes}
            </p>
          )}
        </div>

        {/* Franja inferior: récord + estado + Buscar ahora */}
        <div className="grid gap-5 border-t border-dashed border-slate-300/80 bg-slate-100/40 p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-7">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-ink shadow-lg shadow-emerald-500/25">
              <Trophy className="h-5.5 w-5.5" />
            </span>
            <div className="min-w-0">
              <span className="block text-[10px] font-semibold tracking-[0.14em] text-emerald-700 uppercase">
                {isDemoPreview ? "Ejemplo de mínimo" : "Mínimo histórico"}
              </span>
              <span className="block text-4xl leading-tight font-bold tracking-tight text-slate-900 tabular-nums">
                {formatEur(displayedLowest, search.currency)}
              </span>
              <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                {isDemoPreview ? (
                  "Pendiente de primer barrido"
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatRelativeDateTime(search.last_run_at ?? search.last_checked_at)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                      <span className={`h-1.5 w-1.5 rounded-full ${TONE_DOT[runStatus.tone]}`} />
                      {runStatus.label}
                    </span>
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="sm:w-80">
            <ScanButton searchId={search.id} variant="hero" allowQuick />
          </div>

          {runStatus.detail && (
            <p className="text-[11px] leading-relaxed text-slate-500 sm:col-span-2">
              {runStatus.detail}
            </p>
          )}
        </div>
      </section>

      {/* Banner de datos de prueba si todavía no ha corrido el worker */}
      {isDemoPreview && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
          <div>
            <p className="font-semibold">Vista previa con datos de ejemplo</p>
            <p className="mt-0.5 text-xs text-sky-800 sm:text-sm">
              Pulsa <strong>Buscar ahora</strong> para lanzar el primer barrido real en
              la nube; el Top 5 y la gráfica se sustituirán automáticamente.
            </p>
          </div>
        </div>
      )}

      {/* Top 5 ofertas más baratas */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3 px-1">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Top {deals.length} más baratas
          </h2>
          <span className="text-right text-[11px] text-slate-500">
            Precio total · todos los pasajeros
          </span>
        </div>

        <div className="space-y-4">
          {deals.map((deal, i) => (
            <DealCard key={deal.id} deal={deal} paxCount={paxCount} index={i} />
          ))}
        </div>
      </section>

      {/* Evolución histórica de precios */}
      <section className="glass rounded-3xl p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
              Evolución del precio
            </h2>
            <p className="text-xs text-slate-500">
              Toca o pasa el cursor por la gráfica para ver cada barrido
            </p>
          </div>
          {isDemoPreview && (
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
              Ejemplo
            </span>
          )}
        </div>

        <PriceHistoryChart
          history={history}
          currency={search.currency}
          record={isDemoPreview ? null : search.lowest_price_seen}
        />
      </section>
    </div>
  );
}

function Chip({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/50 px-2.5 py-1">
      {icon && <span className="text-slate-400">{icon}</span>}
      {children}
    </span>
  );
}
