"use client";
import { useState } from "react";
import Avatar from "./Avatar";
import type { Hit } from "@/services/types";
import { profileUrl } from "@/lib/paths";

// La BD entrega bloques de 30; aquí se muestran de 10 en 10 y todo lo traído queda en memoria.
export default function SearchResults({ q, initial }: { q: string; initial: { items: Hit[]; hasMore: boolean } }) {
  const [items, setItems] = useState(initial.items);
  const [more, setMore] = useState(initial.hasMore);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const pages = Math.max(1, Math.ceil(items.length / 10));
  const last = page + 1 >= pages && !more;

  async function next() {
    if (page + 1 < pages) return setPage(page + 1);
    if (!more || busy) return;
    setBusy(true);
    const r = await fetch(`/api/search?q=${encodeURIComponent(q)}&block=${Math.floor(items.length / 30)}`).then((x) => x.json()).catch(() => null);
    setBusy(false);
    if (!r?.items?.length) return setMore(false);
    setItems([...items, ...r.items]); setMore(r.hasMore); setPage(page + 1);
  }

  if (!items.length) return (
    <div className="empty">
      <h2>Sin resultados para «{q}»</h2>
      <p>Revisa cómo se escribe o prueba con parte del nombre. Solo aparecen los portafolios publicados.</p>
    </div>
  );
  return (
    <>
      <p className="count">{more ? `Más de ${items.length}` : items.length} {items.length === 1 ? "resultado" : "resultados"}</p>
      <ul className="hits">
        {items.slice(page * 10, page * 10 + 10).map((h) => (
          <li key={h.username}>
            <a href={profileUrl(h.username)}>
              <Avatar name={h.name} color={h.avatarColor} src={h.avatar} size={48} />
              <span className="hit-t"><b>{h.name}</b><span className="hit-u">@{h.username}</span><span className="hit-h">{h.headline || "Sin descripción todavía"}</span></span>
            </a>
          </li>
        ))}
      </ul>
      {(pages > 1 || more) && (
        <nav className="pager" aria-label="Páginas de resultados">
          <button className="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
          <span>Página {page + 1}{!more ? ` de ${pages}` : ""}</span>
          <button className="ghost" disabled={busy || last} onClick={next}>{busy ? "Cargando…" : "Siguiente"}</button>
        </nav>
      )}
    </>
  );
}
