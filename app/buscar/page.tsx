import SearchBar from "@/components/SearchBar";
import SearchResults from "@/components/SearchResults";
import { searchProfiles } from "@/services/portfolio";
export const dynamic = "force-dynamic";
export const metadata = { title: "Buscar" };

export default async function P({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 40).toLowerCase().replace(/^@/, "");
  const initial = q ? await searchProfiles(q, 0).catch(() => ({ items: [], hasMore: false })) : { items: [], hasMore: false };
  return (
    <main className="narrow found">
      <h1>{q ? <>Resultados para «{q}»</> : "Buscar portafolios"}</h1>
      <SearchBar q={q} autoFocus={!q} />
      {q ? <SearchResults key={q} q={q} initial={initial} /> : <p className="lead">Escribe el usuario o el nombre de alguien. No hace falta escribirlo exacto.</p>}
    </main>
  );
}
