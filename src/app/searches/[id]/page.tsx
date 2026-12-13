import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { SearchDetailClient } from "@/components/SearchDetailClient";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { buildDemoPreviewForSearch } from "@/lib/demo-data";
import type { DealRow, PriceHistoryRow, SearchRow } from "@/types/database";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SearchDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  if (!UUID_RE.test(id) || !isSupabaseConfigured()) {
    notFound();
  }

  const supabase = getSupabaseAdmin();
  const [{ data: search }, { data: historyRaw }] = await Promise.all([
    supabase.from("searches_overview").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("price_history")
      .select("*")
      .eq("search_id", id)
      .order("checked_at", { ascending: false })
      .limit(30),
  ]);

  if (!search) {
    notFound();
  }

  const searchRow = search as SearchRow;
  const historyRows = ((historyRaw ?? []) as PriceHistoryRow[]).slice().reverse();

  let dealsRows: DealRow[] = [];
  const latestWithResults = (historyRaw ?? []).find((h) => h.results_count > 0);
  if (latestWithResults) {
    const { data: runDeals } = await supabase
      .from("deals")
      .select("*")
      .eq("search_id", id)
      .eq("run_id", latestWithResults.run_id)
      .order("rank", { ascending: true })
      .limit(5);
    dealsRows = (runDeals ?? []) as DealRow[];
  } else {
    const { data: fallbackDeals } = await supabase
      .from("deals")
      .select("*")
      .eq("search_id", id)
      .order("found_at", { ascending: false })
      .order("rank", { ascending: true })
      .limit(5);
    dealsRows = (fallbackDeals ?? []) as DealRow[];
  }

  const isDemoPreview = dealsRows.length === 0 && historyRows.length === 0;
  const preview = isDemoPreview
    ? buildDemoPreviewForSearch(searchRow)
    : { deals: dealsRows, history: historyRows };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <SearchDetailClient
          search={searchRow}
          deals={preview.deals}
          history={preview.history}
          isDemoPreview={isDemoPreview}
        />
      </main>
    </div>
  );
}
