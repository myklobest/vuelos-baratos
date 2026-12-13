import { Navbar } from "@/components/Navbar";
import { DashboardClient } from "@/components/DashboardClient";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { SearchRow } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const configured = isSupabaseConfigured();
  let searches: SearchRow[] = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("searches_overview")
        .select("*")
        .order("status", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) {
        loadError = `No se pudieron cargar las búsquedas: ${error.message}`;
      } else {
        searches = (data ?? []) as SearchRow[];
      }
    } catch (err) {
      loadError =
        err instanceof Error ? err.message : "Error al conectar con Supabase.";
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <DashboardClient
          initialSearches={searches}
          supabaseConfigured={configured}
          loadError={loadError}
        />
      </main>
    </div>
  );
}
