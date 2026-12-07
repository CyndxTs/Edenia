import SearchBar from "@/components/SearchBar";
import SearchResults from "@/components/SearchResults";
export const metadata = { title: "Buscar" };

// La página no consulta la BD: navega al instante y los resultados llegan en el navegador (con esqueleto mientras cargan).
export default async function P({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 40).toLowerCase().replace(/^@/, "");
  return (
    <main className="narrow found">
      <h1>{q ? <>Resultados para «@{q}»</> : "Buscar portafolios"}</h1>
      <SearchBar q={q} autoFocus={!q} />
      {q ? <SearchResults key={q} q={q} /> : <p className="lead">Escribe el @usuario de alguien. No hace falta escribirlo exacto.</p>}
    </main>
  );
}
