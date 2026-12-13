import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { SearchForm } from "@/components/SearchForm";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { SearchRow } from "@/types/database";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditSearchPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;
  if (!UUID_RE.test(id) || !isSupabaseConfigured()) {
    notFound();
  }

  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("searches")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <SearchForm mode="edit" initial={data as SearchRow} />
      </main>
    </div>
  );
}
