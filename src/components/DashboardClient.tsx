"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Calendar,
  Clock,
  GitBranch,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
  Trophy,
  Users,
} from "lucide-react";
import type { SearchRow } from "@/types/database";
import {
  formatAlertMode,
  formatDateWindow,
  formatDuration,
  formatEur,
  formatPassengers,
  formatRelativeDateTime,
  resolveRunStatus,
} from "@/lib/format";
import { RouteLine } from "@/components/RouteLine";
import { ScanButton } from "@/components/ScanButton";

interface DashboardClientProps {
  initialSearches: SearchRow[];
  supabaseConfigured: boolean;
  loadError: string | null;
}

const TONE_DOT: Record<string, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  slate: "bg-slate-400",
};

export function DashboardClient({
  initialSearches,
  supabaseConfigured,
  loadError,
}: DashboardClientProps) {
  const [searches, setSearches] = useState<SearchRow[]>(initialSearches);
  const [filter, setFilter] = useState<"all" | "active" | "paused">("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Mantener sincronizado tras router.refresh() del polling "Buscar ahora"
  useEffect(() => {
    setSearches(initialSearches);
  }, [initialSearches]);

  const activeCount = searches.filter((s) => s.status === "active").length;
  const pausedCount = searches.length - activeCount;
  const bestOverall = searches.reduce<SearchRow | null>((best, item) => {
    if (item.lowest_price_seen == null) return best;
    if (!best || best.lowest_price_seen == null) return item;
    return Number(item.lowest_price_seen) < Number(best.lowest_price_seen)
      ? item
      : best;
  }, null);

  const filtered = searches.filter((s) =>
    filter === "all" ? true : s.status === filter
  );

  async function handleToggleStatus(search: SearchRow) {
    setActionError(null);
    const nextStatus = search.status === "active" ? "paused" : "active";
    setBusyId(search.id);
    setSearches((prev) =>
      prev.map((item) =>
        item.id === search.id ? { ...item, status: nextStatus } : item
      )
    );
    try {
      const res = await fetch(`/api/searches/${search.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo cambiar el estado.");
      }
    } catch (err) {
      setSearches((prev) =>
        prev.map((item) =>
          item.id === search.id ? { ...item, status: search.status } : item
        )
      );
      setActionError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setActionError(null);
    setBusyId(id);
    try {
      const res = await fetch(`/api/searches/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo eliminar la búsqueda.");
      }
      setSearches((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-[calc(env(safe-area-inset-bottom)+2rem)] sm:px-6 sm:py-8">
      {/* Aviso si falta SUPABASE_SERVICE_ROLE_KEY */}
      {!supabaseConfigured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div className="space-y-1">
              <p className="font-semibold">
                Falta configurar <code>SUPABASE_SERVICE_ROLE_KEY</code> en{" "}
                <code>.env.local</code>
              </p>
              <p className="text-amber-800">
                El esquema SQL ya está aplicado en Supabase, pero el servidor
                necesita tu clave secreta (<code>service_role</code> o{" "}
                <code>sb_secret_...</code>) para leer y guardar búsquedas.
                Pégala en <code>.env.local</code> y reinicia{" "}
                <code>npm run dev</code>.
              </p>
            </div>
          </div>
        </div>
      )}

      {(loadError || actionError) && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {actionError || loadError}
        </div>
      )}

      {/* Cabecera + acción global de rastreo */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Mis búsquedas
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <strong className="font-semibold text-slate-700 tabular-nums">
                {activeCount}
              </strong>{" "}
              {activeCount === 1 ? "activa" : "activas"}
            </span>
            <span className="text-slate-300">·</span>
            <span>
              <strong className="font-semibold text-slate-700 tabular-nums">
                {pausedCount}
              </strong>{" "}
              {pausedCount === 1 ? "pausada" : "pausadas"}
            </span>
            {bestOverall && bestOverall.lowest_price_seen != null && (
              <>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700 tabular-nums">
                  <Trophy className="h-3.5 w-3.5" />
                  Mejor chollo:{" "}
                  {formatEur(bestOverall.lowest_price_seen, bestOverall.currency)}
                </span>
              </>
            )}
          </div>
        </div>

        {supabaseConfigured && activeCount > 0 && (
          <ScanButton searchId={null} variant="bar" />
        )}
      </section>

      {/* Filtros */}
      {searches.length > 0 && (
        <div className="flex items-center justify-between gap-3">
          <div className="glass inline-flex rounded-2xl p-1 text-xs font-medium">
            {(
              [
                { key: "all", label: `Todas (${searches.length})` },
                { key: "active", label: `Activas (${activeCount})` },
                { key: "paused", label: `Pausadas (${pausedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-xl px-3 py-1.5 transition-all ${
                  filter === tab.key
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Estado vacío */}
      {filtered.length === 0 ? (
        <div className="glass flex flex-col items-center justify-center rounded-3xl border-dashed px-6 py-16 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <TrendingDown className="h-6 w-6" />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            {searches.length === 0
              ? "Todavía no tienes búsquedas"
              : "No hay búsquedas en este filtro"}
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Crea una búsqueda flexible por meses o fechas libres —con o sin
            parada intermedia en Hub— y el sistema guardará siempre el Top 5 más
            barato.
          </p>
          <Link
            href="/searches/new"
            className="mt-5 inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:opacity-90 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Crear primera búsqueda
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((search, index) => {
            const isActive = search.status === "active";
            const hasSavedDeals =
              search.lowest_price_seen !== null ||
              search.lowest_deal_id !== null;
            const runStatus = resolveRunStatus(search, {
              hasDeals: hasSavedDeals,
              dealsFoundAt: search.lowest_price_seen_at ?? null,
            });
            const lastScan = search.last_run_at ?? search.last_checked_at;

            const hubDays =
              search.hub_min_days !== null || search.hub_max_days !== null
                ? `${search.hub_min_days ?? 0}–${search.hub_max_days ?? 5}d`
                : "Hub";

            const routeStops = [
              { code: search.origins.join("/"), caption: "Origen" },
              ...(search.hub_enabled &&
              search.hub_airports &&
              search.hub_airports.length > 0
                ? [
                    {
                      code: search.hub_airports.join("/"),
                      hub: true,
                      caption: `Hub · ${hubDays}`,
                    },
                  ]
                : []),
              {
                code: search.destinations.join("/"),
                caption: formatDuration(search),
              },
            ];

            return (
              <article
                key={search.id}
                style={{ animationDelay: `${index * 55}ms` }}
                className={`glass animate-fade-up group relative overflow-hidden rounded-3xl transition-all hover:border-slate-300 ${
                  isActive ? "" : "opacity-75"
                }`}
              >
                {isActive && search.lowest_price_seen !== null && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 -right-20 h-44 w-44 rounded-full bg-emerald-400/10 blur-3xl transition-opacity group-hover:opacity-100"
                  />
                )}

                {/* Cuerpo superior: título, botón rápido, ruta y metadatos */}
                <div className="relative space-y-4 p-4 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Link
                        href={`/searches/${search.id}`}
                        className="text-lg font-semibold tracking-tight text-slate-900 transition-colors hover:text-sky-700 sm:text-xl"
                      >
                        {search.name}
                      </Link>
                      {!isActive && (
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                          Pausada
                        </span>
                      )}
                      {search.hub_enabled && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                          <GitBranch className="h-3 w-3" />
                          Hub
                        </span>
                      )}
                    </div>

                    <div className="shrink-0">
                      <ScanButton searchId={search.id} variant="compact" />
                    </div>
                  </div>

                  {/* Ruta estilo tarjeta de embarque */}
                  <Link
                    href={`/searches/${search.id}`}
                    className="block rounded-2xl py-1 transition-opacity hover:opacity-90"
                  >
                    <RouteLine stops={routeStops} size="md" />
                  </Link>

                  {/* Metadatos + estado honesto del último barrido */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/50 px-2.5 py-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {formatDateWindow(search)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/50 px-2.5 py-1">
                      <Users className="h-3 w-3 text-slate-400" />
                      {formatPassengers(search)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/50 px-2.5 py-1">
                      <BellRing className="h-3 w-3 text-slate-400" />
                      {formatAlertMode(
                        search.alert_mode,
                        search.max_budget_eur
                      )}
                    </span>
                    <span
                      title={runStatus.detail ?? undefined}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/50 px-2.5 py-1"
                    >
                      <Clock className="h-3 w-3 text-slate-400" />
                      <span>{formatRelativeDateTime(lastScan)}</span>
                      <span
                        className={`ml-0.5 h-1.5 w-1.5 rounded-full ${TONE_DOT[runStatus.tone]}`}
                      />
                      <span className="text-slate-700">{runStatus.label}</span>
                    </span>
                  </div>
                </div>

                {/* Perforación de tarjeta de embarque */}
                <div className="relative h-0">
                  <span className="absolute top-1/2 -left-3 h-6 w-6 -translate-y-1/2 rounded-full border border-slate-200 bg-slate-50" />
                  <span className="absolute top-1/2 -right-3 h-6 w-6 -translate-y-1/2 rounded-full border border-slate-200 bg-slate-50" />
                  <div className="mx-5 border-t border-dashed border-slate-300/80" />
                </div>

                {/* Franja inferior: mínimo histórico + controles */}
                <div className="relative flex flex-col gap-4 bg-slate-100/35 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <span className="block text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
                      Mínimo histórico
                    </span>
                    {search.lowest_price_seen !== null ? (
                      <div className="mt-0.5 flex items-baseline gap-2">
                        <span className="bg-gradient-to-r from-emerald-500 to-teal-400 bg-clip-text text-3xl leading-none font-bold tracking-tight text-transparent tabular-nums">
                          {formatEur(search.lowest_price_seen, search.currency)}
                        </span>
                        {search.lowest_price_seen_at && (
                          <span className="text-[11px] text-slate-500">
                            {formatRelativeDateTime(
                              search.lowest_price_seen_at
                            )}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="mt-0.5 block text-lg font-semibold text-slate-400">
                        Sin precio aún
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <div className="flex items-center gap-2">
                      {/* Interruptor rápido Activar/Pausar */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isActive}
                        aria-label={
                          isActive ? "Pausar búsqueda" : "Activar búsqueda"
                        }
                        disabled={busyId === search.id}
                        onClick={() => handleToggleStatus(search)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50 ${
                          isActive ? "bg-emerald-600" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-snow shadow-xs transition-transform ${
                            isActive ? "translate-x-5.5" : "translate-x-1"
                          }`}
                        />
                      </button>

                      <Link
                        href={`/searches/${search.id}/edit`}
                        title="Editar búsqueda"
                        aria-label="Editar búsqueda"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/60 text-slate-600 transition hover:text-slate-900 active:scale-95"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>

                      {confirmDeleteId === search.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === search.id}
                            onClick={() => handleDelete(search.id)}
                            className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-snow transition hover:bg-rose-700 disabled:opacity-50"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-xl border border-slate-200 bg-white/60 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          title="Eliminar búsqueda"
                          aria-label="Eliminar búsqueda"
                          onClick={() => setConfirmDeleteId(search.id)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/60 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-95"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <Link
                      href={`/searches/${search.id}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 active:scale-[0.98]"
                    >
                      Ver ofertas
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
