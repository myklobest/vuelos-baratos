"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Plane } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Contraseña incorrecta.");
        return;
      }
      const nextPath = searchParams.get("from");
      const safeTarget =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="fixed top-4 right-4 z-10 pt-[env(safe-area-inset-top)]">
        <ThemeToggle />
      </div>

      <div className="glass glow-border animate-fade-up relative w-full max-w-sm overflow-hidden rounded-3xl p-7 sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-20 h-48 w-48 rounded-full bg-sky-400/15 blur-3xl"
        />

        <div className="relative mb-6 flex flex-col items-center text-center">
          <div className="relative mb-3.5 flex h-13 w-13 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-950 via-[#0b1221] to-emerald-950 text-snow shadow-xl shadow-sky-500/15 ring-1 ring-white/10">
            <span className="absolute -top-2.5 -right-2.5 h-7 w-7 rounded-full bg-sky-400/60 blur-md" />
            <Plane className="relative h-6 w-6" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Cazador de Vuelos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Acceso privado familiar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-4">
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-600 uppercase"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Introduce tu clave de acceso"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 py-3 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || password.length === 0}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 px-4 text-sm font-semibold text-snow shadow-lg shadow-indigo-500/25 transition hover:shadow-indigo-500/40 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verificando…" : "Entrar"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <LoginForm />
    </Suspense>
  );
}
