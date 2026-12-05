"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { searchUsers } from "@/services/users.service";
import type { User } from "@/services/types";
import Logo from "./Logo";
import SessionNav from "./SessionNav";

const Bar = ({ w = "100%", h = 8 }: { w?: string; h?: number }) => <i className="bar" style={{ width: w, height: h }} />;
const MockA = () => (
  <div className="mk a">
    <div className="mside"><i className="dot" /><Bar w="70%" h={10} /><Bar /><Bar w="85%" /><Bar w="60%" /></div>
    <div className="mgrid">{[0, 1, 2, 3].map((n) => <div className="mcard" key={n}><i className="mshot" style={{ filter: `hue-rotate(${n * 35}deg)` }} /><Bar w="60%" /><Bar w="90%" h={6} /></div>)}</div>
  </div>
);
const MockB = () => (
  <div className="mk b"><i className="mhero" /><Bar w="45%" h={14} /><div><Bar /><Bar w="92%" /><Bar w="75%" /></div><div className="chipsr"><i /><i /><i /></div></div>
);
const MockC = () => (
  <div className="mk c">
    {[70, 40, 85, 55].map((v) => <div className="mrow" key={v}><Bar w="26%" /><i className="trk"><i style={{ width: v + "%" }} /></i></div>)}
    <div className="sw4">{["var(--acc)", "var(--acc2)", "#a78bfa", "#f472b6"].map((c) => <i key={c} style={{ background: c }} />)}</div>
  </div>
);
const SLABS = [{ name: "Perfil", c: "#4f2ff0", el: <MockA /> }, { name: "Proyecto", c: "#a78bfa", el: <MockB /> }, { name: "Editor", c: "#38bdf8", el: <MockC /> }];

export default function Landing() {
  const [q, setQ] = useState("");
  const [res, setRes] = useState<User[]>([]);
  useEffect(() => { if (!q.trim()) { setRes([]); return; } searchUsers(q).then(setRes); }, [q]);
  return (
    <>
    <header className="top">
      <a className="brand" href="/"><Logo size={30} />Edenia</a>
      <SessionNav />
    </header>
    <main className="land">
      <section className="copy">
        <h1>Tus proyectos,<br /><mark>a la vista</mark> de todos.</h1>
        <p className="mut">Web, móvil, escritorio o consola: cada app con su vista previa, su sitio y su código, en un solo enlace.</p>
        <form className="searchform" onSubmit={(e) => { e.preventDefault(); if (res[0]) location.href = "/@" + res[0].username; }}>
          <label className="search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca un usuario" aria-label="Buscar usuario" autoComplete="off" />
          </label>
          {q.trim() && (
            <ul className="results">
              {res.map((u) => <li key={u.username}><a href={"/@" + u.username}><b>@{u.username}</b><span className="mut">{u.headline}</span></a></li>)}
              {!res.length && <li className="mut">No encontramos a nadie con ese nombre.</li>}
            </ul>
          )}
        </form>
      </section>
      <section className="stage" aria-hidden
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style;
          s.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5) * 2)); s.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5) * 2));
        }}>
        <div className="rig">
          {SLABS.map((s, i) => (
            <figure className="slab" key={s.name} style={{ "--i": i, "--c": s.c } as CSSProperties}>
              {s.el}
              <img src={`/assets/landing/slab-${i + 1}.png`} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />
            </figure>
          ))}
        </div>
      </section>
    </main>
    <div className="ribbon" aria-hidden><div>{Array.from({ length: 8 }, (_, k) => <span key={k}>Web · Móvil · Escritorio · Consola</span>)}</div></div>
    </>
  );
}
