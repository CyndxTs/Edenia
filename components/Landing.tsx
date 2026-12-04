"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { searchUsers } from "@/services/users.service";
import type { User } from "@/services/types";
import Logo from "./Logo";

export default function Landing({ slabs }: { slabs: { name: string; img: string; accent: string }[] }) {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<User[]>([]);
  useEffect(() => { searchUsers(q).then(setRes); }, [q]);
  return (
    <main className="land">
      <section className="copy">
        <a className="brand" href="/"><Logo size={34} />Edenia</a>
        <h1>Tus proyectos, a la vista de quien abra tu enlace.</h1>
        <p className="mut">Cada app con su vista previa, su demo y su código. Sin iniciar sesión para mirar.</p>
        <label className="search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca un usuario, por ejemplo cyndxts" aria-label="Buscar usuario" />
        </label>
        <ul className="results">
          {res.map((u) => (
            <li key={u.username}><a href={"/@" + u.username}><b>@{u.username}</b><span className="mut">{u.headline}</span></a></li>
          ))}
          {!res.length && <li className="mut">Nadie con ese nombre. Revisa la ortografía del usuario.</li>}
        </ul>
      </section>
      <section className="stage" aria-hidden
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style;
          s.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2)); s.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
        }}>
        <div className="rig">
          {slabs.map((s, i) => (
            <figure className="slab" key={s.name} style={{ "--i": i, "--c": s.accent } as CSSProperties}>
              <img src={s.img} alt={"Vista previa de " + s.name} /><figcaption>{s.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
