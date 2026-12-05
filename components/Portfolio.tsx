"use client";
import { useEffect, useState, type CSSProperties } from "react";
import ProjIcon from "./ProjIcon";
import Avatar from "./Avatar";
import Logo from "./Logo";
import { previewOf } from "@/services/users.service";
import { PRESETS, FONTS, loadState, saveState, applyTheme, initial, type S, type St } from "@/lib/store";
import type { Layout, Project, Section, User } from "@/services/types";

const TAGS = { web: "Web", mobile: "Móvil", desktop: "Escritorio", cli: "Consola" };
const LAYOUTS: Record<Layout, string> = { grid: "Cuadrícula", list: "Lista", featured: "Destacado" };

function move<T extends { id: string }>(arr: T[], id: string, dir: -1 | 1, same: (a: T, b: T) => boolean = () => true): T[] {
  const i = arr.findIndex((x) => x.id === id);
  let j = i + dir;
  while (j >= 0 && j < arr.length && !same(arr[i], arr[j])) j += dir;
  if (j < 0 || j >= arr.length) return arr;
  const c = [...arr]; [c[i], c[j]] = [c[j], c[i]]; return c;
}

export default function Portfolio({ user, isOwner = false }: { user: User; isOwner?: boolean }) {
  const [saved, setSaved] = useState<St>(initial(user));
  const [d, setD] = useState<St>(initial(user));
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"tema" | "secciones" | "proyectos">("tema");
  const [del, setDel] = useState("");
  const [ask, setAsk] = useState(false);
  useEffect(() => { const v = loadState(user); setSaved(v); setD(v); }, [user]);
  useEffect(() => { applyTheme(d.s); }, [d.s]);
  const { s, secs, projs } = d;
  const dirty = JSON.stringify(saved) !== JSON.stringify(d);
  const close = () => { setOpen(false); setAsk(false); setD(saved); setDel(""); };
  const tryClose = () => (dirty ? setAsk(true) : close());
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { if (ask) setAsk(false); else tryClose(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const set = <K extends keyof S>(k: K, v: S[K]) => setD((o) => ({ ...o, s: { ...o.s, [k]: v } }));
  const setSecs = (f: (x: Section[]) => Section[]) => setD((o) => ({ ...o, secs: f(o.secs) }));
  const setProjs = (f: (x: Project[]) => Project[]) => setD((o) => ({ ...o, projs: f(o.projs) }));
  const upSec = (id: string, p: Partial<Section>) => setSecs((x) => x.map((z) => (z.id === id ? { ...z, ...p } : z)));
  const upProj = (id: string, p: Partial<Project>) => setProjs((x) => x.map((z) => (z.id === id ? { ...z, ...p } : z)));
  const delSec = (id: string) => {
    const rest = secs.filter((x) => x.id !== id);
    setD((o) => ({ ...o, secs: rest, projs: o.projs.map((p) => (p.section === id ? { ...p, section: rest[0].id } : p)) }));
    setDel("");
  };
  const color = (k: "bg1" | "bg2" | "acc" | "acc2" | "card" | "txt", l: string) => <label className="field"><span>{l}</span><input type="color" value={s[k]} onChange={(e) => set(k, e.target.value)} /></label>;

  return (
    <>
      <div className="wrap">
        <aside className="side">
          <a className="brand" href="/"><Logo size={26} />Edenia</a>
          <Avatar name={user.name} seed={user.username} src={user.avatar} />
          <h1>{user.name}</h1>
          <p className="mut">{user.headline} · {user.location}</p>
          <p>{user.bio}</p>
          <div>{user.skills.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
          <p>{user.links.map((l) => <a key={l.label} href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}</p>
          {isOwner && <button className="btn" onClick={() => (open ? tryClose() : setOpen(true))}>{open ? "Cerrar editor" : "Personalizar"}</button>}
        </aside>
        <main>
          {!projs.length && <p className="mut">Este usuario aún no publicó proyectos.</p>}
          {secs.map((sec) => {
            const items = projs.filter((p) => p.section === sec.id);
            if (!items.length && !open) return null;
            return (
              <section key={sec.id} style={{ "--c": sec.color } as CSSProperties}>
                <h2>{sec.name}</h2>
                {!items.length && <p className="mut">Sin proyectos en esta sección. Muévelos desde la pestaña Proyectos.</p>}
                <div className={"grid " + (sec.layout ?? "grid")}>
                  {items.map((p) => (
                    <article className={"card" + (s.border === "glow" ? " glow" : "")} key={p.id} style={{ "--c": p.accent } as CSSProperties}>
                      <div className="shot"><img src={previewOf(p)} alt={"Vista previa de " + p.name} loading="lazy" /></div>
                      <div className="body">
                        <h3 style={p.font ? { fontFamily: `"${p.font}"` } : undefined}>
                          <ProjIcon p={p} /><a className="stretch" href={`/@${user.username}/${p.id}`}>{p.name}</a>
                        </h3>
                        <span className="tag">{TAGS[p.platform]}</span><span className="tag">{p.runtime === "cloud" ? "En la nube" : "En el dispositivo"}</span>
                        <p className="mut">{p.desc}</p>
                        <p className="acts">
                          {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Ver</a>}
                          {p.repo && <a href={p.repo} target="_blank" rel="noreferrer">Código</a>}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </main>
      </div>
      {isOwner && open && (<>
        <div className={"scrim" + (ask ? " dim" : "")} onClick={tryClose} />
        <div className="panel" role="dialog" aria-label="Editor">
          <header className="phead">
            <div><b>Editar portafolio</b><span className="mut">{dirty ? "Cambios sin guardar" : "Todo guardado"}</span></div>
            <div className="pact">
              <button className="ghost" disabled={!dirty} onClick={() => { setD(saved); setDel(""); }}>Descartar</button>
              <button className="btn" disabled={!dirty} onClick={() => { saveState(user, d); setSaved(d); }}>Guardar</button>
              <button className="xbtn" aria-label="Cerrar editor" onClick={tryClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg></button>
            </div>
          </header>
          <div className="tabs" role="tablist">
            {(["tema", "secciones", "proyectos"] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>)}
          </div>
          <div className="pbody">
            {tab === "tema" && (<>
              <h4>Estilos listos</h4>
              <div className="chips">{Object.entries(PRESETS).map(([k, v]) => (
                <button key={k} className="chip" onClick={() => setD((o) => ({ ...o, s: { ...o.s, ...v, animate: v.animate ?? true } }))}>
                  <i style={{ background: `linear-gradient(135deg,${v.acc},${v.acc2})` }} />{k}
                </button>))}</div>
              <label className="field"><span>Color de una de tus apps</span><span className="sws">{projs.map((p) => <button key={p.id} title={p.name} aria-label={"Usar el color de " + p.name} className="sw" style={{ background: p.accent }} onClick={() => set("acc", p.accent)} />)}</span></label>
              <h4>Fondo</h4>
              {color("bg1", "Color 1")}{color("bg2", "Color 2")}
              <label className="field"><span>Ángulo</span><input type="range" min={0} max={360} value={s.ang} onChange={(e) => set("ang", +e.target.value)} /></label>
              <label className="field"><span>Animación</span><span className="switch"><input type="checkbox" checked={s.animate} onChange={(e) => set("animate", e.target.checked)} /><i /></span></label>
              <h4>Colores</h4>
              {color("acc", "Acento")}{color("acc2", "Acento 2")}{color("card", "Tarjetas")}{color("txt", "Texto")}
              <h4>Tarjetas y texto</h4>
              <label className="field"><span>Redondeo</span><input type="range" min={0} max={32} value={s.rad} onChange={(e) => set("rad", +e.target.value)} /></label>
              <label className="field"><span>Borde</span><select value={s.border} onChange={(e) => set("border", e.target.value as S["border"])}><option value="solid">Sólido</option><option value="dashed">Punteado</option><option value="glow">Brillo</option></select></label>
              <label className="field"><span>Fuente general</span><select value={s.font} onChange={(e) => set("font", e.target.value)}>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></label>
              <button className="ghost wide" onClick={() => setD(initial(user))}>Volver a los valores originales</button>
            </>)}
            {tab === "secciones" && (<>
              {secs.map((z, i) => (
                <div className="row" key={z.id}>
                  <div className="r1"><input aria-label="Nombre de la sección" value={z.name} onChange={(e) => upSec(z.id, { name: e.target.value })} /><input type="color" aria-label="Color" value={z.color} onChange={(e) => upSec(z.id, { color: e.target.value })} /></div>
                  <div className="r1">
                    <select aria-label="Distribución" value={z.layout ?? "grid"} onChange={(e) => upSec(z.id, { layout: e.target.value as Layout })}>{Object.entries(LAYOUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <span><button className="ghost" disabled={i === 0} aria-label="Subir sección" onClick={() => setSecs((x) => move(x, z.id, -1))}>Subir</button>
                    <button className="ghost" disabled={i === secs.length - 1} aria-label="Bajar sección" onClick={() => setSecs((x) => move(x, z.id, 1))}>Bajar</button></span>
                  </div>
                  {del === z.id
                    ? <div className="r1"><span className="mut">Sus proyectos pasan a otra sección.</span><span><button className="danger" onClick={() => delSec(z.id)}>Eliminar</button> <button className="ghost" onClick={() => setDel("")}>Cancelar</button></span></div>
                    : <button className="ghost" disabled={secs.length < 2} title={secs.length < 2 ? "Debe quedar al menos una sección" : ""} onClick={() => setDel(z.id)}>Eliminar sección</button>}
                </div>
              ))}
              <button className="btn wide" onClick={() => setSecs((x) => [...x, { id: "s" + Date.now(), name: "Nueva sección", color: s.acc2, layout: "grid" }])}>Crear sección</button>
            </>)}
            {tab === "proyectos" && projs.map((p) => (
              <div className="row" key={p.id}>
                <div className="r1"><b className="pn"><ProjIcon p={p} size={18} /> {p.name}</b>
                  <span><button className="ghost" aria-label={"Subir " + p.name} onClick={() => setProjs((x) => move(x, p.id, -1, (a, b) => a.section === b.section))}>Subir</button>
                  <button className="ghost" aria-label={"Bajar " + p.name} onClick={() => setProjs((x) => move(x, p.id, 1, (a, b) => a.section === b.section))}>Bajar</button></span></div>
                <label className="field"><span>Sección</span><select value={p.section} onChange={(e) => upProj(p.id, { section: e.target.value })}>{secs.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}</select></label>
                <label className="field"><span>Fuente del título</span><select value={p.font ?? ""} onChange={(e) => upProj(p.id, { font: e.target.value || undefined })}><option value="">Igual que el tema</option>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></label>
                <label className="field"><span>Color</span><input type="color" value={p.accent} onChange={(e) => upProj(p.id, { accent: e.target.value })} /></label>
                <label className="field"><span>Icono junto al título</span><select value={p.iconMode ?? "auto"} onChange={(e) => upProj(p.id, { iconMode: e.target.value as "auto" | "none" })}><option value="auto">Automático (del sitio)</option><option value="none">Ninguno</option></select></label>
                <div className="field col"><span>Rutas de la vista previa (máx. 3)</span>{[0, 1, 2].map((k) => { const ps = [0, 1, 2].map((j) => (p.previewPaths ?? ["/"])[j] ?? ""); return <input key={k} aria-label={"Ruta " + (k + 1)} placeholder={k ? "/otra-ruta" : "/"} value={ps[k]} onChange={(e) => upProj(p.id, { previewPaths: ps.map((x, j) => (j === k ? e.target.value : x)) })} />; })}</div>
                <div className="field col"><span>Colores del sitio</span>
                  <button className="ghost" disabled={!p.live} onClick={async () => { const r = await fetch("/api/palette?url=" + encodeURIComponent(p.live ?? "")).then((x) => x.json()).catch(() => ({ colors: [] })); upProj(p.id, { palette: r.colors }); }}>Extraer del sitio</button>
                  <span className="sws">{(p.palette ?? []).map((c) => <button key={c} className="sw" title={c} aria-label={"Usar " + c} style={{ background: c }} onClick={() => upProj(p.id, { accent: c })} />)}</span></div>
              </div>
            ))}
          </div>
        </div>
        {ask && (
          <div className="confirm" role="alertdialog" aria-label="Descartar cambios">
            <b>¿Descartar los cambios?</b>
            <p className="mut">Hiciste cambios que no guardaste. Si cierras ahora, se pierden.</p>
            <div className="pact"><button className="ghost" autoFocus onClick={() => setAsk(false)}>Seguir editando</button><button className="danger" onClick={close}>Descartar y cerrar</button></div>
          </div>
        )}
      </>)}
    </>
  );
}
