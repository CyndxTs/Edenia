import Icon from "./Icon";
export default function SearchBar({ q = "", size = "md", autoFocus = false }: { q?: string; size?: "sm" | "md" | "lg"; autoFocus?: boolean }) {
  return (
    <form className={"search search-" + size} action="/buscar" role="search">
      <Icon n="search" s={size === "lg" ? 20 : 17} />
      <input name="q" defaultValue={q} placeholder={size === "sm" ? "Buscar usuarios" : "Busca a alguien por su usuario o nombre"} aria-label="Buscar usuarios" autoComplete="off" autoFocus={autoFocus} maxLength={40} />
      {size !== "sm" && <button className="btn">Buscar</button>}
    </form>
  );
}
