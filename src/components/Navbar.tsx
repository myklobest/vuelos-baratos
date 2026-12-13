"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Plane, Plus } from "lucide-react";
import { useState } from "react";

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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <Plane className="h-4.5 w-4.5" />
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-semibold tracking-tight sm:text-base">
              Cazador de Vuelos
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Rastreo flexible privado
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/searches/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            <span>Nueva búsqueda</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
