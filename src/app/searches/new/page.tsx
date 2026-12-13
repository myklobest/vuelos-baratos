import { Navbar } from "@/components/Navbar";
import { SearchForm } from "@/components/SearchForm";

export default function NewSearchPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main>
        <SearchForm mode="create" />
      </main>
    </div>
  );
}
