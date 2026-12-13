import { Navbar } from "@/components/Navbar";
import { SearchForm } from "@/components/SearchForm";

export default function NewSearchPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <SearchForm mode="create" />
      </main>
    </div>
  );
}
