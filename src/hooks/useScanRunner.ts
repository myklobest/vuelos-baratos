"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export type ScanPhase =
  | "idle"
  | "dispatching"
  | "queued"
  | "running"
  | "done"
  | "error";

interface PersistedScan {
  runId: number | null;
  htmlUrl: string | null;
  dispatchedAt: string;
  quick: boolean;
}

interface StatusResponse {
  searches: { id: string; last_run_at: string | null }[];
  run: {
    id: number;
    status: string;
    conclusion: string | null;
    htmlUrl: string;
  } | null;
}

export interface ScanState {
  phase: ScanPhase;
  error: string | null;
  errorCode: string | null;
  runUrl: string | null;
  elapsedSec: number;
  updatedCount: number;
  totalCount: number;
}

const POLL_MS = 10_000;
const FIRST_POLL_MS = 4_000;
const MAX_WAIT_MS = 35 * 60_000;

function storageKey(searchId: string | null) {
  return `vb-scan:${searchId ?? "all"}`;
}

function readPersisted(searchId: string | null): PersistedScan | null {
  try {
    const raw = localStorage.getItem(storageKey(searchId));
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistedScan;
    if (Date.now() - new Date(data.dispatchedAt).getTime() > MAX_WAIT_MS) {
      localStorage.removeItem(storageKey(searchId));
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

/**
 * Lanza un barrido en GitHub Actions y hace polling suave (cada 10 s) hasta que
 * cambia `last_run_at` en Supabase; refresca los datos de la página sin recargar.
 */
export function useScanRunner(searchId: string | null) {
  const router = useRouter();
  const [state, setState] = useState<ScanState>({
    phase: "idle",
    error: null,
    errorCode: null,
    runUrl: null,
    elapsedSec: 0,
    updatedCount: 0,
    totalCount: 0,
  });
  const jobRef = useRef<PersistedScan | null>(null);
  const signatureRef = useRef<string>("");
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingRef = useRef(false);

  const clearJob = useCallback(() => {
    jobRef.current = null;
    signatureRef.current = "";
    if (pollTimer.current) clearTimeout(pollTimer.current);
    pollTimer.current = null;
    try {
      localStorage.removeItem(storageKey(searchId));
    } catch {
      /* noop */
    }
  }, [searchId]);

  const finish = useCallback(
    (ok: boolean, message?: string, runUrl?: string | null) => {
      clearJob();
      router.refresh();
      setState((s) => ({
        ...s,
        phase: ok ? "done" : "error",
        error: ok ? null : (message ?? "El barrido no terminó correctamente."),
        errorCode: null,
        runUrl: runUrl ?? s.runUrl,
      }));
      if (ok) {
        setTimeout(() => {
          setState((s) => (s.phase === "done" ? { ...s, phase: "idle" } : s));
        }, 7000);
      }
    },
    [clearJob, router]
  );

  const poll = useCallback(async () => {
    const job = jobRef.current;
    if (!job || pollingRef.current) return;
    pollingRef.current = true;
    try {
      const params = new URLSearchParams();
      if (searchId) params.set("search_id", searchId);
      if (job.runId) params.set("run_id", String(job.runId));
      const res = await fetch(`/api/scan/status?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = (await res.json()) as StatusResponse;
      if (jobRef.current !== job) return;

      const since = new Date(job.dispatchedAt).getTime();
      const updated = data.searches.filter(
        (s) => s.last_run_at && new Date(s.last_run_at).getTime() > since
      );
      const signature = data.searches
        .map((s) => `${s.id}:${s.last_run_at ?? ""}`)
        .join("|");
      if (signatureRef.current && signature !== signatureRef.current) {
        router.refresh(); // resultados nuevos → refresco progresivo
      }
      signatureRef.current = signature;

      const run = data.run;
      const runUrl = run?.htmlUrl ?? job.htmlUrl;
      const allUpdated =
        data.searches.length > 0 && updated.length >= data.searches.length;

      if (searchId ? updated.length > 0 : allUpdated) {
        finish(true, undefined, runUrl);
        return;
      }
      if (run && run.status === "completed") {
        if (run.conclusion === "success" || updated.length > 0) {
          finish(true, undefined, runUrl);
        } else {
          finish(
            false,
            run.conclusion === "cancelled"
              ? "El barrido se canceló en GitHub Actions (otro barrido ocupó la cola)."
              : "El barrido falló en GitHub Actions. Revisa el log del run.",
            runUrl
          );
        }
        return;
      }
      if (Date.now() - since > MAX_WAIT_MS) {
        finish(false, "El barrido está tardando demasiado. Revisa GitHub Actions.", runUrl);
        return;
      }

      setState((s) => ({
        ...s,
        phase:
          run && run.status !== "in_progress" && updated.length === 0
            ? "queued"
            : "running",
        runUrl,
        updatedCount: updated.length,
        totalCount: data.searches.length,
      }));
    } catch {
      /* red inestable en móvil: se reintenta en el siguiente ciclo */
    } finally {
      pollingRef.current = false;
    }
  }, [finish, router, searchId]);

  const schedule = useCallback(
    (delay: number) => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
      pollTimer.current = setTimeout(async () => {
        await poll();
        if (jobRef.current) schedule(POLL_MS);
      }, delay);
    },
    [poll]
  );

  // Reanudar un barrido en curso tras recargar o volver a la app
  useEffect(() => {
    const persisted = readPersisted(searchId);
    if (persisted) {
      jobRef.current = persisted;
      setState((s) => ({ ...s, phase: "running", runUrl: persisted.htmlUrl }));
      schedule(500);
    }
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [schedule, searchId]);

  // Al volver a primer plano (móvil), consultar al instante
  useEffect(() => {
    function onVisible() {
      if (document.visibilityState === "visible" && jobRef.current) schedule(0);
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [schedule]);

  // Cronómetro visible
  const active =
    state.phase === "dispatching" ||
    state.phase === "queued" ||
    state.phase === "running";
  useEffect(() => {
    if (!active) return;
    const tick = () => {
      const job = jobRef.current;
      if (!job) return;
      setState((s) => ({
        ...s,
        elapsedSec: Math.max(
          0,
          Math.floor((Date.now() - new Date(job.dispatchedAt).getTime()) / 1000)
        ),
      }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [active]);

  const start = useCallback(
    async (opts?: { quick?: boolean }) => {
      if (jobRef.current || state.phase === "dispatching") return;
      setState({
        phase: "dispatching",
        error: null,
        errorCode: null,
        runUrl: null,
        elapsedSec: 0,
        updatedCount: 0,
        totalCount: 0,
      });
      try {
        const res = await fetch(
          searchId ? `/api/searches/${searchId}/scan` : "/api/scan",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quick: Boolean(opts?.quick) }),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setState((s) => ({
            ...s,
            phase: "error",
            error: data.error || "No se pudo lanzar el barrido.",
            errorCode: data.code ?? null,
          }));
          return;
        }
        const job: PersistedScan = {
          runId: data.runId ?? null,
          htmlUrl: data.htmlUrl ?? null,
          dispatchedAt: data.dispatchedAt ?? new Date().toISOString(),
          quick: Boolean(opts?.quick),
        };
        jobRef.current = job;
        signatureRef.current = "";
        try {
          localStorage.setItem(storageKey(searchId), JSON.stringify(job));
        } catch {
          /* noop */
        }
        setState((s) => ({ ...s, phase: "queued", runUrl: job.htmlUrl }));
        schedule(FIRST_POLL_MS);
      } catch {
        setState((s) => ({
          ...s,
          phase: "error",
          error: "Sin conexión con el servidor. Revisa tu red e inténtalo de nuevo.",
        }));
      }
    },
    [schedule, searchId, state.phase]
  );

  const dismiss = useCallback(() => {
    setState((s) =>
      s.phase === "error" || s.phase === "done"
        ? { ...s, phase: "idle", error: null, errorCode: null }
        : s
    );
  }, []);

  return { state, start, dismiss, busy: active };
}
