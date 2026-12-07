import SearchBar from "@/components/SearchBar";
export default function NotFound() {
  return (
    <main className="narrow center-page">
      <h1>No encontramos esta página</h1>
      <p className="lead">Puede que el portafolio no exista, no esté publicado o haya cambiado de usuario. Búscalo por su nombre.</p>
      <SearchBar />
    </main>
  );
}
