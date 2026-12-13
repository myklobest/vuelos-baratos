"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  GitBranch,
  Pencil,
  Plus,
  Trash2,
  TrendingDown,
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
  formatRunStatus,
} from "@/lib/format";

interface DashboardClientProps {
  initialSearches: SearchRow[];
  supabaseConfigured: boolean;
  loadError: string | null;
}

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

  const activeCount = searches.filter((s) => s.status === "active").length;
  const pausedCount = searches.length - activeCount;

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
      // Revertir en caso de error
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
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Aviso si falta SUPABASE_SERVICE_ROLE_KEY */}
      {!supabaseConfigured && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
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
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError || loadError}
        </div>
      )}

      {/* Cabecera y métricas rápidas */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Mis búsquedas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeCount} {activeCount === 1 ? "activa" : "activas"} ·{" "}
            {pausedCount} {pausedCount === 1 ? "pausada" : "pausadas"}
          </p>
        </div>

        {/* Filtros */}
        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 text-xs font-medium shadow-2xs">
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
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                filter === tab.key
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Estado vacío */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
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
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Crear primera búsqueda
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((search) => {
            const isActive = search.status === "active";
            const runStatus = formatRunStatus(
              search.last_run_status ?? search.last_history_status
            );
            const lastScan = search.last_run_at ?? search.last_checked_at;
            const statusToneClasses =
              runStatus.tone === "emerald"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : runStatus.tone === "amber"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : runStatus.tone === "rose"
                    ? "bg-rose-50 text-rose-700 border-rose-200"
                    : "bg-slate-100 text-slate-600 border-slate-200";

            return (
              <article
                key={search.id}
                className={`group rounded-2xl border bg-white p-5 shadow-2xs transition hover:border-slate-300 hover:shadow-sm ${
                  isActive
                    ? "border-slate-200/90"
                    : "border-slate-200/70 bg-slate-50/50 opacity-85"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  {/* Columna izquierda: nombre, ruta y metadatos */}
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/searches/${search.id}`}
                        className="text-lg font-semibold tracking-tight text-slate-900 hover:text-sky-700"
                      >
                        {search.name}
                      </Link>
                      {!isActive && (
                        <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          Pausada
                        </span>
                      )}
                      {search.hub_enabled && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          <GitBranch className="h-3 w-3" />
                          Con parada Hub
                        </span>
                      )}
                    </div>

                    {/* Ruta visual */}
                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-800">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs tracking-wider text-slate-900">
                        {search.origins.join(" / ")}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      {search.hub_enabled &&
                        search.hub_airports &&
                        search.hub_airports.length > 0 && (
                          <>
                            <span className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-xs tracking-wider text-amber-900">
                              {search.hub_airports.join(" / ")}
                              {search.hub_min_days !== null ||
                              search.hub_max_days !== null
                                ? ` (${search.hub_min_days ?? 0}–${search.hub_max_days ?? "∞"}d)`
                                : ""}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          </>
                        )}
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs tracking-wider text-slate-900">
                        {search.destinations.join(" / ")}
                      </span>
                      <span className="ml-1 text-xs font-normal text-slate-500">
                        · {formatDuration(search)}
                      </span>
                    </div>

                    {/* Metadatos */}
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {formatDateWindow(search)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {formatPassengers(search)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatRelativeDateTime(lastScan)}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusToneClasses}`}
                      >
                        {runStatus.label}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400">
                      Alerta: {formatAlertMode(search.alert_mode, search.max_budget_eur)}
                    </p>
                  </div>

                  {/* Columna derecha: Récord histórico + acciones */}
                  <div className="flex items-end justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="block text-[11px] font-medium tracking-wide text-slate-400 uppercase">
                        Mínimo histórico
                      </span>
                      {search.lowest_price_seen !== null ? (
                        <>
                          <span className="block text-2xl font-bold tracking-tight text-emerald-700 tabular-nums sm:text-3xl">
                            {formatEur(search.lowest_price_seen, search.currency)}
                          </span>
                          {search.lowest_price_seen_at && (
                            <span className="block text-[11px] text-slate-400">
                              {formatRelativeDateTime(search.lowest_price_seen_at)}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="block text-lg font-semibold text-slate-400">
                          Sin precio aún
                        </span>
                      )}
                    </div>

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
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            isActive ? "translate-x-5.5" : "translate-x-1"
                          }`}
                        />
                      </button>

                      <Link
                        href={`/searches/${search.id}/edit`}
                        title="Editar búsqueda"
                        aria-label="Editar búsqueda"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>

                      {confirmDeleteId === search.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === search.id}
                            onClick={() => handleDelete(search.id)}
                            className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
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
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}

                      <Link
                        href={`/searches/${search.id}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800"
                      >
                        Ver ofertas
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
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
