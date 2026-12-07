"use client";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";
import type { Hit } from "@/services/types";
import { profileUrl } from "@/lib/paths";

const Skeleton = () => (
  <ul className="hits" aria-hidden>
    {Array.from({ length: 5 }, (_, i) => (
      <li key={i} className="sk-hit"><i className="sk circle" /><span className="hit-t"><i className="sk line w40" /><i className="sk line w25" /><i className="sk line w60" /></span><i className="sk line w10" /></li>
    ))}
  </ul>
);

// La BD entrega bloques de 30 ordenados por cercanía; aquí se muestran de 10 en 10 y lo traído queda en memoria.
export default function SearchResults({ q }: { q: string }) {
  const [items, setItems] = useState<Hit[] | null>(null);
  const [more, setMore] = useState(false), [page, setPage] = useState(0), [busy, setBusy] = useState(false), [err, setErr] = useState(false);
  const get = (block: number) => fetch(`/api/search?q=${encodeURIComponent(q)}&block=${block}`).then((x) => (x.ok ? x.json() : Promise.reject())) as Promise<{ items: Hit[]; hasMore: boolean }>;

  useEffect(() => {
    let live = true;
    get(0).then((r) => { if (live) { setItems(r.items); setMore(r.hasMore); } }).catch(() => live && (setErr(true), setItems([])));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  if (!items) return <Skeleton />;
  const pages = Math.max(1, Math.ceil(items.length / 10)), last = page + 1 >= pages && !more;
  async function next() {
    if (page + 1 < pages) return setPage(page + 1);
    if (!more || busy || !items) return;
    setBusy(true);
    const r = await get(Math.floor(items.length / 30)).catch(() => null);
    setBusy(false);
    if (!r?.items?.length) return setMore(false);
    setItems([...items, ...r.items]); setMore(r.hasMore); setPage(page + 1);
  }

  if (!items.length) return (
    <div className="empty">
      <h2>{err ? "No pudimos buscar" : `Nadie con un usuario parecido a «@${q}»`}</h2>
      <p>{err ? "Revisa tu conexión e intenta de nuevo." : "Revisa cómo se escribe. Solo aparecen los portafolios publicados."}</p>
    </div>
  );
  return (
    <>
      <ul className="hits">
        {items.slice(page * 10, page * 10 + 10).map((h) => (
          <li key={h.username}>
            <a href={profileUrl(h.username)}>
              <Avatar name={h.name || h.username} color={h.avatarColor} src={h.avatar} size={48} />
              <span className="hit-t"><b>{h.name || h.username}</b><span className="hit-u">@{h.username}</span>{h.headline && <span className="hit-h">{h.headline}</span>}</span>
              <span className="hit-n"><b>{h.projects}</b>{h.projects === 1 ? "proyecto" : "proyectos"}</span>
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
