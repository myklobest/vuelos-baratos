"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Plane, Plus } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Navbar() {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-slate-50/70 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2 text-slate-900 transition-opacity hover:opacity-90 sm:gap-2.5"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-950 via-[#0b1221] to-emerald-950 text-snow shadow-lg shadow-sky-500/10 ring-1 ring-white/10">
            <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-sky-400/60 blur-md" />
            <Plane className="relative h-4.5 w-4.5 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-semibold tracking-tight sm:text-base">
              Cazador de Vuelos
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Rastreo flexible privado
            </span>
          </div>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/searches/new"
            className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-900 px-2.5 text-xs font-medium text-white shadow-xs transition hover:opacity-90 active:scale-[0.98] sm:gap-1.5 sm:px-3.5 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nueva búsqueda</span>
            <span className="sm:hidden">Nueva</span>
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/60 text-slate-600 transition hover:text-slate-900 active:scale-95 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
