"use client";
import { useState } from "react";
import Modal from "./Modal";
import TagPicker from "./TagPicker";
import MediaStrip from "./MediaStrip";
import Icon from "../Icon";
import Markdown from "../Markdown";
import ProjIcon from "../ProjIcon";
import { ColorRow, FONT_OPTS, RangeRow, Row, Seg, SelectRow } from "../pf/Controls";
import { cardLook } from "@/lib/look";
import { FONTS, ff, mix, type Border, type Theme } from "@/lib/theme";
import { compressImage, upload } from "@/lib/files";
import { PLATFORM, type CardStyle, type Limits, type Platform, type Project } from "@/services/types";
import type { Catalog } from "./Editor";

type Tab = "datos" | "look" | "readme";
const okUrl = (v?: string) => { if (!v) return true; try { return /^https?:$/.test(new URL(v).protocol); } catch { return false; } };
const fixUrl = (v: string) => { const x = v.trim(); return x && !/^https?:\/\//i.test(x) ? "https://" + x : x; };

export default function ProjectDialog({ init, isNew, theme, catalog, limits, prev, onSave, onDelete, onClose }: {
  init: Project; isNew: boolean; theme: Theme; catalog: Catalog; limits: Limits; prev?: Project;
  onSave: (p: Project) => void; onDelete: () => void; onClose: () => void;
}) {
  const [p, setP] = useState(init), [tab, setTab] = useState<Tab>("datos");
  const [err, setErr] = useState(""), [busy, setBusy] = useState(""), [mdView, setMdView] = useState<"edit" | "view">("edit");
  const set = (x: Partial<Project>) => setP((o) => ({ ...o, ...x }));
  const maxT = Math.max(limits.tech, prev?.tech.length ?? 0), maxL = Math.max(limits.langs, prev?.langs.length ?? 0);
  const card: CardStyle = p.card ?? { fill: "solid", c1: theme.card, c2: mix(theme.card, p.accent, 0.25), ang: 160, border: theme.border, bfill: "solid", b1: p.accent, b2: theme.acc2 };
  const setCard = (x: Partial<CardStyle>) => set({ card: { ...card, ...x } });

  function done() {
    const name = p.name.trim();
    if (!name) { setTab("datos"); return setErr("Ponle un nombre a tu proyecto."); }
    if (!okUrl(p.live)) { setTab("datos"); return setErr("La dirección del sitio web no es válida."); }
    if (!okUrl(p.repo)) { setTab("datos"); return setErr("La dirección del repositorio no es válida."); }
    const paths = p.previewPaths.map((x) => x.trim()).filter(Boolean).map((x) => (x.startsWith("/") ? x : "/" + x));
    onSave({ ...p, name, desc: p.desc.trim(), previewPaths: paths.length ? paths : ["/"] });
  }
  async function inspire() {
    if (!p.live) return;
    setBusy("inspire"); setErr("");
    const u = new URL(p.previewPaths[0] || "/", p.live).toString();
    const j = await fetch("/api/palette?url=" + encodeURIComponent(u)).then((r) => r.json()).catch(() => null);
    setBusy("");
    const c: string[] = j?.colors ?? [];
    if (!c.length) return setErr("No encontramos colores en ese sitio. Elígelos a mano.");
    const a = c[0], b = c[1] ?? theme.acc2;
    set({ accent: a, palette: c, iconMode: "auto", card: { fill: "gradient", c1: mix(theme.card, a, 0.12), c2: mix(theme.card, b, 0.22), ang: 150, border: "solid", bfill: "gradient", b1: a, b2: b } });
  }
  async function readme() {
    if (!p.repo) return setErr("Escribe primero la dirección del repositorio.");
    setBusy("readme"); setErr("");
    const r = await fetch("/api/readme?repo=" + encodeURIComponent(p.repo)).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setErr(j?.error ?? "No se pudo importar el README.");
    set({ readme: j.md, readmeSource: j.source }); setMdView("view");
  }
  async function cardImage(f?: File) {
    if (!f) return;
    setBusy("card"); setErr("");
    try { setCard({ fill: "image", image: await upload("card", await compressImage(f, 900, 1_000_000)) }); } catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const togglePlat = (x: Platform) => set({ platforms: p.platforms.includes(x) ? (p.platforms.length > 1 ? p.platforms.filter((y) => y !== x) : p.platforms) : [...p.platforms, x] });

  return (
    <Modal title={isNew ? "Nuevo proyecto" : p.name || "Proyecto"} onClose={onClose} size="lg" cls="pdlg"
      foot={<>
        {!isNew && <button className="danger ghosty" onClick={onDelete}><Icon n="trash" s={15} />Eliminar</button>}
        <span className="grow" />
        <button className="ghost" onClick={onClose}>Cancelar</button>
        <button className="btn" onClick={done}>{isNew ? "Agregar proyecto" : "Listo"}</button>
      </>}>
      <div className="tabs" role="tablist">
        {([["datos", "Datos"], ["look", "Apariencia"], ["readme", "README"]] as [Tab, string][]).map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {err && <p className="err" role="alert">{err}</p>}

      {tab === "datos" && (
        <div className="pd-grid">
          <label className="field"><span className="flabel">Nombre</span>
            <input value={p.name} maxLength={80} autoFocus onChange={(e) => set({ name: e.target.value })} placeholder="MoraPack 4D" /></label>
          <label className="field"><span className="flabel">Resumen<small className="cnt">{p.desc.length}/280</small></span>
            <textarea rows={3} value={p.desc} maxLength={280} onChange={(e) => set({ desc: e.target.value })} placeholder="Qué hace y para quién, en una o dos frases." /></label>
          <div className="field"><span className="flabel">Tipos</span>
            <div className="toggles">
              {(Object.keys(PLATFORM) as Platform[]).map((x) => (
                <button type="button" key={x} aria-pressed={p.platforms.includes(x)} className={"tgl" + (p.platforms.includes(x) ? " on" : "")} onClick={() => togglePlat(x)}>{PLATFORM[x]}</button>
              ))}
            </div>
          </div>
          <TagPicker label="Tecnologías" value={p.tech} options={catalog.tech} max={maxT} onChange={(tech) => set({ tech })} />
          <TagPicker label="Lenguajes" optional value={p.langs} options={catalog.langs} max={maxL} onChange={(langs) => set({ langs })} />
          <label className="field"><span className="flabel">Sitio web<em> · opcional</em></span>
            <input type="url" inputMode="url" value={p.live ?? ""} placeholder="https://mi-proyecto.netlify.app"
              onChange={(e) => set({ live: e.target.value || undefined })} onBlur={(e) => set({ live: fixUrl(e.target.value) || undefined })} /></label>
          {p.live && (
            <div className="field"><span className="flabel">Rutas de vista previa<small className="cnt">{p.previewPaths.length}/3</small></span>
              {p.previewPaths.map((r, i) => (
                <div className="path-row" key={i}>
                  <code>{p.live?.replace(/\/$/, "")}</code>
                  <input value={r} onChange={(e) => set({ previewPaths: p.previewPaths.map((x, j) => (j === i ? e.target.value : x)) })} placeholder="/" aria-label={`Ruta ${i + 1}`} />
                  <button type="button" className="icon-btn" disabled={p.previewPaths.length === 1} aria-label="Quitar ruta" onClick={() => set({ previewPaths: p.previewPaths.filter((_, j) => j !== i) })}><Icon n="x" s={14} /></button>
                </div>
              ))}
              {p.previewPaths.length < 3 && <button type="button" className="ghost sm" onClick={() => set({ previewPaths: [...p.previewPaths, "/"] })}><Icon n="plus" s={14} />Agregar ruta</button>}
              <p className="hint">Tomamos una captura de cada ruta para mostrarla en tu proyecto.</p>
            </div>
          )}
          <label className="field"><span className="flabel">Repositorio<em> · opcional</em></span>
            <input type="url" inputMode="url" value={p.repo ?? ""} placeholder="https://github.com/usuario/repo"
              onChange={(e) => set({ repo: e.target.value || undefined })} onBlur={(e) => set({ repo: fixUrl(e.target.value) || undefined })} /></label>
          <MediaStrip value={p.media} onChange={(media) => set({ media })} />
        </div>
      )}

      {tab === "look" && (
        <div className="pd-look">
          <div className="pd-look-l">
            <button className="ghost wide" disabled={!p.live || busy === "inspire"} onClick={inspire} title={p.live ? "" : "Agrega el sitio web en Datos"}>
              <Icon n="palette" s={16} />{busy === "inspire" ? "Leyendo el sitio…" : "Inspirarse del sitio web"}
            </button>
            {!p.live && <p className="hint">Agrega el sitio web en «Datos» para tomar sus colores.</p>}
            {p.palette.length > 0 && <div className="swatches">{p.palette.map((c) => <button key={c} style={{ background: c }} aria-label={"Usar " + c} title={c} onClick={() => set({ accent: c })} />)}</div>}
            <div className="clist">
              <Row label="Ícono del sitio"><Seg label="Ícono" value={p.iconMode} options={[["auto", "Mostrar"], ["none", "Ocultar"]]} onChange={(iconMode) => set({ iconMode })} /></Row>
              <SelectRow label="Fuente del título" value={p.font ?? ""} options={FONT_OPTS(FONTS)} onChange={(font) => set({ font: font || undefined })} />
              <ColorRow label="Acento" value={p.accent} onChange={(accent) => set({ accent })} />
              <Row label="Tarjeta"><Seg label="Estilo de la tarjeta" value={p.card ? "own" : "theme"} options={[["theme", "Del tema"], ["own", "Propia"]]} onChange={(v) => set({ card: v === "own" ? card : undefined })} /></Row>
            </div>
            {p.card && <>
              <div className="clist">
                <Row label="Fondo"><Seg label="Fondo de la tarjeta" value={card.fill} options={[["solid", "Sólido"], ["gradient", "Degradado"], ["image", "Imagen"]]} onChange={(fill) => setCard({ fill })} /></Row>
                {card.fill !== "image" && <ColorRow label={card.fill === "gradient" ? "Color 1" : "Color"} value={card.c1} onChange={(c1) => setCard({ c1 })} />}
                {card.fill === "gradient" && <><ColorRow label="Color 2" value={card.c2} onChange={(c2) => setCard({ c2 })} /><RangeRow label="Ángulo" value={card.ang} min={0} max={360} unit="°" onChange={(ang) => setCard({ ang })} /></>}
                {card.fill === "image" && (
                  <Row label="Imagen">
                    <label className="ghost sm">{busy === "card" ? "Subiendo…" : card.image ? "Cambiar" : "Subir"}
                      <input type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { cardImage(e.target.files?.[0]); e.target.value = ""; }} /></label>
                  </Row>
                )}
                <Row label="Borde"><Seg label="Borde" value={card.border} options={[["none", "No"], ["solid", "Línea"], ["dashed", "Disc."], ["glow", "Brillo"]] as [Border, string][]} onChange={(border) => setCard({ border })} /></Row>
                {card.border !== "none" && <>
                  {card.border !== "dashed" && <Row label="Color del borde"><Seg label="Color del borde" value={card.bfill} options={[["solid", "Sólido"], ["gradient", "Degradado"]]} onChange={(bfill) => setCard({ bfill })} /></Row>}
                  <ColorRow label={card.bfill === "gradient" && card.border !== "dashed" ? "Borde 1" : "Color"} value={card.b1} onChange={(b1) => setCard({ b1 })} />
                  {card.bfill === "gradient" && card.border !== "dashed" && <ColorRow label="Borde 2" value={card.b2} onChange={(b2) => setCard({ b2 })} />}
                </>}
              </div>
              {card.fill === "image" && <p className="hint">Se guarda como WEBP liviano (máx. 1 MB).</p>}
            </>}
            <button className="ghost sm" onClick={() => set({ accent: theme.acc, font: undefined, card: undefined, iconMode: "auto", palette: [] })}>Restablecer apariencia</button>
          </div>
          <div className="pd-look-r" aria-label="Vista previa de la tarjeta">
            <article className="card demo" style={cardLook(p.card, theme, p.accent)}>
              <div className="body">
                <h3 style={{ fontFamily: ff(p.font) }}><ProjIcon p={p} /><span>{p.name || "Tu proyecto"}</span></h3>
                <p className="tags">{p.platforms.map((x) => <span className="tag" key={x}>{PLATFORM[x]}</span>)}</p>
                <p className="desc">{p.desc || "El resumen de tu proyecto aparece aquí."}</p>
                {[...p.langs, ...p.tech].length > 0 && <ul className="chips sm">{[...p.langs, ...p.tech].slice(0, 4).map((c) => <li key={c}>{c}</li>)}</ul>}
              </div>
            </article>
          </div>
        </div>
      )}

      {tab === "readme" && (
        <div className="pd-readme">
          <div className="rd-bar">
            <button className="ghost sm" onClick={readme} disabled={busy === "readme"}><Icon n="github" s={15} />{busy === "readme" ? "Importando…" : "Importar del repositorio"}</button>
            <Seg label="Modo del README" value={mdView} options={[["edit", "Editar"], ["view", "Visualizar"]]} onChange={setMdView} />
          </div>
          {mdView === "edit"
            ? <textarea className="md-src" value={p.readme} onChange={(e) => set({ readme: e.target.value })} placeholder={"# Mi proyecto\n\nEscribe en Markdown: tablas, listas de tareas, imágenes y diagramas mermaid."} aria-label="README en Markdown" />
            : <div className="md-view">{p.readme.trim() ? <Markdown md={p.readme} /> : <p className="hint">Aún no hay README.</p>}</div>}
        </div>
      )}
    </Modal>
  );
}
