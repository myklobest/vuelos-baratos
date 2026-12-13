import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { validateSearchInput } from "@/lib/validation";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID de búsqueda inválido." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Falta SUPABASE_SERVICE_ROLE_KEY en .env.local." },
      { status: 503 }
    );
  }

  const supabase = getSupabaseAdmin();
  const [{ data: search, error: searchErr }, { data: history, error: histErr }] =
    await Promise.all([
      supabase.from("searches_overview").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("price_history")
        .select("*")
        .eq("search_id", id)
        .order("checked_at", { ascending: false })
        .limit(30),
    ]);

  if (searchErr) {
    return NextResponse.json({ error: searchErr.message }, { status: 500 });
  }
  if (!search) {
    return NextResponse.json({ error: "Búsqueda no encontrada." }, { status: 404 });
  }

  // Obtener el Top 5 del último barrido con resultados (o los 5 más baratos recientes)
  let deals = [];
  const latestRunWithResults = (history ?? []).find((h) => h.results_count > 0);
  if (latestRunWithResults) {
    const { data: runDeals } = await supabase
      .from("deals")
      .select("*")
      .eq("search_id", id)
      .eq("run_id", latestRunWithResults.run_id)
      .order("rank", { ascending: true })
      .limit(5);
    deals = runDeals ?? [];
  } else {
    const { data: fallbackDeals } = await supabase
      .from("deals")
      .select("*")
      .eq("search_id", id)
      .order("found_at", { ascending: false })
      .order("rank", { ascending: true })
      .limit(5);
    deals = fallbackDeals ?? [];
  }

  return NextResponse.json({
    search,
    deals,
    history: histErr ? [] : (history ?? []).slice().reverse(),
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID de búsqueda inválido." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Falta SUPABASE_SERVICE_ROLE_KEY en .env.local." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Atajo rápido: solo activar/pausar estado desde el dashboard
  const keys = Object.keys(body);
  if (keys.length === 1 && keys[0] === "status") {
    const nextStatus = body.status;
    if (nextStatus !== "active" && nextStatus !== "paused") {
      return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("searches")
      .update({ status: nextStatus })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ search: data });
  }

  const parsed = validateSearchInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("searches")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: `Error al actualizar la búsqueda: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ search: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "ID de búsqueda inválido." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Falta SUPABASE_SERVICE_ROLE_KEY en .env.local." },
      { status: 503 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("searches").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: `Error al eliminar la búsqueda: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
