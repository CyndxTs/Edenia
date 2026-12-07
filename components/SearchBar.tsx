"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
// Busca por @usuario. Con el recuadro vacío no hace nada; si hay texto, navega al instante a los resultados.
export default function SearchBar({ q = "", size = "md", autoFocus = false }: { q?: string; size?: "sm" | "md" | "lg"; autoFocus?: boolean }) {
  const router = useRouter();
  const [v, setV] = useState(q);
  const t = v.trim().replace(/^@/, "");
  return (
    <form className={"search search-" + size} role="search" onSubmit={(e) => { e.preventDefault(); if (t) router.push("/buscar?q=" + encodeURIComponent(t)); }}>
      <Icon n="search" s={size === "lg" ? 20 : 17} />
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={size === "sm" ? "Buscar @usuario" : "Busca a alguien por su @usuario"}
        aria-label="Buscar por nombre de usuario" autoComplete="off" autoFocus={autoFocus} maxLength={40} spellCheck={false} />
      {size !== "sm" && <button className="btn" disabled={!t}>Buscar</button>}
    </form>
  );
}
