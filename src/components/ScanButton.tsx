"use client";

import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Radar,
  X,
  Zap,
} from "lucide-react";
import { useScanRunner, type ScanState } from "@/hooks/useScanRunner";

function formatElapsed(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function phaseLabel(state: ScanState, scopeAll: boolean): string {
  switch (state.phase) {
    case "dispatching":
      return "Enviando orden a la nube…";
    case "queued":
      return "En cola en GitHub Actions…";
    case "running":
      return scopeAll && state.totalCount > 0
        ? `Buscando vuelos en la nube… ${state.updatedCount}/${state.totalCount}`
        : "Buscando vuelos en la nube…";
    case "done":
      return "¡Resultados actualizados!";
    default:
      return "";
  }
}

interface ScanButtonProps {
  searchId: string | null;
  variant?: "hero" | "compact" | "bar";
  /** Muestra el botón secundario "Rápido" (barrido --quick). */
  allowQuick?: boolean;
}

export function ScanButton({
  searchId,
  variant = "hero",
  allowQuick = false,
}: ScanButtonProps) {
  const { state, start, dismiss, busy } = useScanRunner(searchId);
  const scopeAll = searchId === null;
  const label = phaseLabel(state, scopeAll);

  // ------- Variante compacta (tarjetas del dashboard) -------
  if (variant === "compact") {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => (state.phase === "error" ? dismiss() : start())}
          disabled={busy}
          title={
            state.phase === "error"
              ? (state.error ?? "Error")
              : busy
                ? label
                : "Buscar ahora en la nube"
          }
          className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition active:scale-95 disabled:cursor-wait ${
            state.phase === "error"
              ? "border border-rose-200 bg-rose-50 text-rose-700"
              : state.phase === "done"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : busy
                  ? "border border-sky-200 bg-sky-50 text-sky-700"
                  : "border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100"
          }`}
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : state.phase === "done" ? (
            <CheckCircle2 className="h-3.5 w-3.5" />
          ) : state.phase === "error" ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <Radar className="h-3.5 w-3.5" />
          )}
          <span className="tabular-nums">
            {busy
              ? formatElapsed(state.elapsedSec)
              : state.phase === "done"
                ? "Listo"
                : state.phase === "error"
                  ? "Error"
                  : "Buscar"}
          </span>
        </button>
        {state.phase === "error" && state.error && (
          <div
            role="alert"
            className="animate-fade-up absolute top-full right-0 z-20 mt-2 flex w-68 items-start gap-2 rounded-2xl border border-rose-200 bg-white p-3 text-[11px] leading-snug text-rose-700 shadow-xl"
          >
            <div className="min-w-0 flex-1 space-y-0.5">
              {state.errorCode === "missing_github_pat" && (
                <p className="font-semibold text-rose-800">
                  Falta configurar GITHUB_PAT
                </p>
              )}
              <p>{state.error}</p>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Cerrar aviso"
              className="shrink-0 rounded-md p-0.5 text-rose-500 hover:bg-rose-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  }

  const isBar = variant === "bar";

  return (
    <div className={isBar ? "w-full space-y-2.5 sm:w-auto" : "w-full space-y-2.5"}>
      <div className={`flex gap-2 ${isBar ? "" : "flex-col sm:flex-row"}`}>
        <button
          type="button"
          onClick={() => start()}
          disabled={busy}
          className={`group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 font-semibold text-snow shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:brightness-95 ${
            isBar ? "h-11 px-4 text-sm" : "h-12 px-5 text-[15px]"
          }`}
        >
          {busy && <span className="shimmer absolute inset-0" aria-hidden />}
          {busy ? (
            <Loader2 className="relative h-4.5 w-4.5 animate-spin" />
          ) : (
            <Radar className="relative h-4.5 w-4.5 transition-transform group-hover:rotate-45" />
          )}
          <span className="relative">
            {busy
              ? isBar
                ? `Buscando… ${formatElapsed(state.elapsedSec)}`
                : "Buscando vuelos en la nube…"
              : scopeAll
                ? "Buscar todas ahora"
                : "Buscar ahora"}
          </span>
        </button>
        {allowQuick && !busy && (
          <button
            type="button"
            onClick={() => start({ quick: true })}
            title="Barrido rápido: menos consultas a Google (puede encontrar menos opciones)"
            className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white/60 px-4 text-sm font-medium text-slate-700 transition hover:text-slate-900 active:scale-[0.98]"
          >
            <Zap className="h-4 w-4 text-amber-500" />
            Rápido
          </button>
        )}
      </div>

      {state.phase !== "idle" && (
        <StatusPanel state={state} label={label} onDismiss={dismiss} />
      )}
    </div>
  );
}

export function StatusPanel({
  state,
  label,
  onDismiss,
}: {
  state: ScanState;
  label: string;
  onDismiss: () => void;
}) {
  if (state.phase === "error") {
    const missingPat = state.errorCode === "missing_github_pat";
    return (
      <div
        role="alert"
        className="animate-fade-up flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-semibold">
            {missingPat ? "Falta configurar GITHUB_PAT en Vercel" : "No se pudo completar el barrido"}
          </p>
          <p className="leading-relaxed text-rose-700">{state.error}</p>
          {state.runUrl && (
            <a
              href={state.runUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
            >
              Ver log en GitHub <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="rounded-md p-0.5 text-rose-500 hover:bg-rose-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  if (state.phase === "done") {
    return (
      <div className="animate-fade-up flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
        {label}
      </div>
    );
  }

  return (
    <div
      aria-live="polite"
      className="animate-fade-up overflow-hidden rounded-xl border border-sky-200 bg-sky-50 text-xs text-sky-900"
    >
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-500" />
        </span>
        <span className="flex-1 font-medium">{label}</span>
        <span className="font-mono tabular-nums text-sky-700">
          {formatElapsed(state.elapsedSec)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-sky-200 px-3.5 py-2 text-[11px] text-sky-800">
        <span>Suele tardar 2–6 min · se actualizará solo</span>
        {state.runUrl && (
          <a
            href={state.runUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium hover:underline"
          >
            Ver en GitHub <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
      <div className="h-0.5 w-full bg-sky-100">
        <div className="animate-indeterminate h-full w-1/3 bg-gradient-to-r from-transparent via-sky-500 to-transparent" />
      </div>
    </div>
  );
}

export { phaseLabel, formatElapsed };
