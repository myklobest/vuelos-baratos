import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getRun, type RunInfo } from "@/lib/github";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * GET /api/scan/status?search_id=<uuid>&run_id=<n>
 * Polling ligero: `last_run_at` de Supabase + estado del run de GitHub Actions (si se conoce).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const searchId = searchParams.get("search_id");
  const runIdRaw = searchParams.get("run_id");

  if (searchId && !UUID_RE.test(searchId)) {
    return NextResponse.json({ error: "ID de búsqueda inválido." }, { status: 400 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Falta SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  const supabase = getSupabaseAdmin();
  let query = supabase
    .from("searches")
    .select("id, status, last_run_at, last_run_status");
  query = searchId ? query.eq("id", searchId) : query.eq("status", "active");

  const runId = runIdRaw && /^\d+$/.test(runIdRaw) ? Number(runIdRaw) : null;
  const [searchesRes, run] = await Promise.all([
    query,
    runId
      ? getRun(runId).catch(() => null)
      : Promise.resolve<RunInfo | null>(null),
  ]);

  if (searchesRes.error) {
    return NextResponse.json({ error: searchesRes.error.message }, { status: 500 });
  }

  return NextResponse.json(
    { searches: searchesRes.data ?? [], run, now: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } }
  );
}
