"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Avatar from "./Avatar";
import ProjIcon from "./ProjIcon";
import Shot from "./Shot";
import Icon from "./Icon";
import TagInput from "./TagInput";
import ProjectDialog from "./ProjectDialog";
import AppearancePopover from "./AppearancePopover";
import AvatarCropper from "./AvatarCropper";
import ConfirmDialog, { type Ask } from "./ConfirmDialog";
import { previewOf } from "@/services/media";
import { ff, FONTS, themeOf, themeVars } from "@/lib/theme";
import { stable } from "@/lib/stable";
import { LAYOUTS, PLATFORM, RUNTIME, type Layout, type OwnerState, type Portfolio as Doc, type Project, type Section } from "@/services/types";
import { projectUrl } from "@/lib/paths";

const uid = () => crypto.randomUUID();
const swap = <T,>(a: T[], i: number, j: number) => { if (j < 0 || j >= a.length) return a; const c = [...a]; [c[i], c[j]] = [c[j], c[i]]; return c; };
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };

export default function Portfolio({ data, owner, limits }: { data: Doc; owner?: OwnerState; limits?: { projects: number; sections: number } }) {
  const [doc, setDoc] = useState(data);
  const [saved, setSaved] = useState(data);
  const [pending, setPending] = useState(owner?.pending ?? false);
  const [published, setPublished] = useState(owner?.published ?? false);
  const [mode, setMode] = useState<"edit" | "preview">(owner ? "edit" : "preview");
  const [editing, setEditing] = useState<string | null>(null);
  const [look, setLook] = useState(false);
  const [busy, setBusy] = useState<"" | "save" | "publish" | "avatar">("");
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [crop, setCrop] = useState<File | null>(null);

  const edit = !!owner && mode === "edit";
  const maxP = Math.max(limits?.projects ?? 15, data.projects.length), maxS = Math.max(limits?.sections ?? 10, data.sections.length);
  const fullP = doc.projects.length >= maxP, fullS = doc.sections.length >= maxS;
  const savedSig = useMemo(() => stable(saved), [saved]);
  const dirty = !!owner && stable(doc) !== savedSig;
  const t = themeOf(doc.theme);
  const vars = { ...themeVars(t) } as CSSProperties;

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", h);
    return () => removeEventListener("beforeunload", h);
  }, [dirty]);
  useEffect(() => { if (!toast) return; const x = setTimeout(() => setToast(null), 3600); return () => clearTimeout(x); }, [toast]);

  const set = (p: Partial<Doc>) => setDoc((d) => ({ ...d, ...p }));
  const upSec = (id: string, p: Partial<Section>) => setDoc((d) => ({ ...d, sections: d.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) }));
  const upProj = (id: string, p: Partial<Project>) => setDoc((d) => ({ ...d, projects: d.projects.map((x) => (x.id === id ? { ...x, ...p } : x)) }));

  function addSection() {
    const s: Section = { id: uid(), name: doc.sections.length ? "Nueva sección" : "Proyectos", color: t.acc, layout: "grid" };
    set({ sections: [...doc.sections, s] });
  }
  function addProject(sec: Section) {
    const p: Project = { id: uid(), slug: "", name: "Nuevo proyecto", desc: "", readme: "", platform: "web", runtime: "cloud", section: sec.id, accent: sec.color, tech: [], previewPaths: ["/"], iconMode: "auto", palette: [] };
    set({ projects: [...doc.projects, p] }); setEditing(p.id);
  }
  function moveProject(p: Project, dir: -1 | 1) {
    const all = doc.projects, i = all.findIndex((x) => x.id === p.id);
    let j = i + dir;
    while (j >= 0 && j < all.length && all[j].section !== p.section) j += dir;
    set({ projects: swap(all, i, j) });
  }
  function askDeleteProject(p: Project) {
    setAsk({ title: `¿Eliminar «${p.name}»?`, text: "Se quitará de tu borrador. Seguirá visible en la versión publicada hasta que publiques de nuevo.", yes: "Eliminar proyecto",
      onYes: () => { setEditing(null); set({ projects: doc.projects.filter((x) => x.id !== p.id) }); } });
  }
  function askDeleteSection(s: Section) {
    const mine = doc.projects.filter((p) => p.section === s.id), other = doc.sections.find((x) => x.id !== s.id);
    const remove = () => set({
      sections: doc.sections.filter((x) => x.id !== s.id),
      projects: other ? doc.projects.map((p) => (p.section === s.id ? { ...p, section: other.id } : p)) : doc.projects.filter((p) => p.section !== s.id),
    });
    if (!mine.length) return remove();
    setAsk({ title: `¿Eliminar la sección «${s.name}»?`,
      text: other ? `Sus ${mine.length} proyectos pasarán a «${other.name}».` : `Es tu única sección: también se eliminarán sus ${mine.length} proyectos.`,
      yes: "Eliminar sección", onYes: remove });
  }

  async function save(): Promise<boolean> {
    setBusy("save");
    const r = await fetch("/api/portfolio", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(doc) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) { setToast({ text: j?.error ?? "No se pudo guardar. Revisa tu conexión.", bad: true }); return false; }
    const next = { ...doc, projects: doc.projects.map((p) => ({ ...p, slug: j.slugs?.[p.id] ?? p.slug })) };
    setDoc(next); setSaved(next); setPending(true);
    return true;
  }
  async function publish() {
    if (dirty && !(await save())) return;
    setBusy("publish");
    const r = await fetch("/api/profile/publish", { method: "POST" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setToast({ text: j?.error ?? "No se pudo publicar.", bad: true });
    setToast({ text: published ? "Publicaste la nueva versión." : "Tu portafolio ya es público y aparece en el buscador." });
    setPublished(true); setPending(false);
  }
  function pickAvatar(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setToast({ text: "Elige un archivo de imagen.", bad: true });
    if (f.size > 25 * 1024 * 1024) return setToast({ text: "La imagen es demasiado grande (más de 25 MB).", bad: true });
    setCrop(f);
  }
  async function uploadAvatar(f: File) {
    setBusy("avatar");
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/avatar", { method: "POST", body: fd }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setToast({ text: j?.error ?? "No se pudo subir la foto.", bad: true });
    set({ avatar: j.avatar }); setSaved((s) => ({ ...s, avatar: j.avatar })); setPending(true);
  }
  async function removeAvatar() {
    const r = await fetch("/api/avatar", { method: "DELETE" }).catch(() => null);
    if (!r?.ok) return setToast({ text: "No se pudo quitar la foto.", bad: true });
    set({ avatar: undefined }); setSaved((s) => ({ ...s, avatar: undefined })); setPending(true);
  }

  const status = !owner ? "" : !owner.active ? "Cuenta deshabilitada" : dirty ? "Cambios sin guardar" : !published ? "Sin publicar" : pending ? "Cambios sin publicar" : "Publicado";
  const tone = status === "Publicado" ? "ok" : status === "Cambios sin guardar" ? "warn" : "idle";
  const editingP = doc.projects.find((p) => p.id === editing);
  const accents = [...new Set(doc.projects.map((p) => p.accent))];
  const visible = doc.sections.filter((s) => edit || doc.projects.some((p) => p.section === s.id));

  return (
    <div className="pf" style={vars} data-border={t.border} data-anim={t.animate ? "on" : "off"} data-edit={edit || undefined}>
      <div className="pf-bg" aria-hidden><i /><i /><i /></div>

      {owner && (
        <div className="obar">
          <div className="obar-in">
            <div className="seg" role="tablist" aria-label="Modo">
              <button role="tab" aria-selected={mode === "edit"} onClick={() => setMode("edit")}><Icon n="edit" s={16} />Editar</button>
              <button role="tab" aria-selected={mode === "preview"} onClick={() => { setMode("preview"); setLook(false); }}><Icon n="eye" s={16} />Vista previa</button>
            </div>
            <span className={"status " + tone} role="status"><i aria-hidden />{status}</span>
            <div className="obar-act">
              {edit && <button className="ghost" data-look aria-expanded={look} onClick={() => setLook(!look)}><Icon n="palette" s={16} />Apariencia</button>}
              <button className="ghost" disabled={!dirty || !!busy} onClick={save}>{busy === "save" ? "Guardando…" : "Guardar"}</button>
              <button className="btn" disabled={!!busy || !owner.active || (!dirty && !pending && published)} onClick={publish}
                title={!owner.active ? "Reactiva tu cuenta en Mi cuenta para publicar" : undefined}>{busy === "publish" ? "Publicando…" : "Publicar perfil"}</button>
            </div>
            {look && edit && <AppearancePopover t={t} accents={accents} onClose={() => setLook(false)} onChange={(p) => set({ theme: { ...doc.theme, ...p } })} />}
          </div>
        </div>
      )}

      <div className="pf-wrap">
        <aside className="pf-side" style={{ fontFamily: ff(t.sideFont) }}>
          <div className="av-wrap">
            <Avatar name={doc.name || doc.username} color={doc.avatarColor} src={doc.avatar} size={112} />
            {edit && (
              <div className="av-tools">
                <label className="ghost sm">
                  <Icon n="upload" s={15} />{busy === "avatar" ? "Subiendo…" : doc.avatar ? "Cambiar foto" : "Subir foto"}
                  <input type="file" accept="image/*" hidden onChange={(e) => { pickAvatar(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {doc.avatar && <button className="icon-btn" aria-label="Quitar foto" title="Quitar foto" onClick={removeAvatar}><Icon n="trash" s={16} /></button>}
              </div>
            )}
          </div>

          {edit ? <>
            <input className="ed ed-name" value={doc.name} onChange={(e) => set({ name: e.target.value })} placeholder="Tu nombre" aria-label="Nombre público" maxLength={60} />
            <p className="handle">@{doc.username}</p>
            <input className="ed" value={doc.headline} onChange={(e) => set({ headline: e.target.value })} placeholder="A qué te dedicas" aria-label="Titular" maxLength={120} />
            <label className="ed-ic"><Icon n="pin" s={16} /><input className="ed" value={doc.location} onChange={(e) => set({ location: e.target.value })} placeholder="Ciudad, país" aria-label="Ubicación" maxLength={80} /></label>
            <textarea className="ed ed-bio" value={doc.bio} onChange={(e) => set({ bio: e.target.value })} placeholder="Cuéntale a quien visite tu portafolio quién eres y qué construyes." aria-label="Biografía" maxLength={600} rows={4} />
            <label className="rowf"><span>Disponible para trabajar</span><span className="switch"><input type="checkbox" checked={doc.openToWork} onChange={(e) => set({ openToWork: e.target.checked })} /><i /></span></label>
            <div className="ed-blk"><span className="lbl">Habilidades</span><TagInput className="ed" label="Habilidades" value={doc.skills} onChange={(skills) => set({ skills })} placeholder="React, TypeScript, Supabase" /></div>
            <div className="ed-blk">
              <span className="lbl">Enlaces</span>
              {doc.links.map((l, i) => (
                <div className="link-ed" key={i}>
                  <input className="ed" value={l.label} placeholder="Nombre" aria-label={"Nombre del enlace " + (i + 1)} onChange={(e) => set({ links: doc.links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                  <input className="ed" value={l.url} placeholder="https://" aria-label={"URL del enlace " + (i + 1)} onChange={(e) => set({ links: doc.links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} />
                  <button className="icon-btn" aria-label="Quitar enlace" onClick={() => set({ links: doc.links.filter((_, j) => j !== i) })}><Icon n="x" s={15} /></button>
                </div>
              ))}
              {doc.links.length < 8 && <button className="ghost sm" onClick={() => set({ links: [...doc.links, { label: "", url: "" }] })}><Icon n="plus" s={15} />Agregar enlace</button>}
            </div>
            <label className="rowf"><span><Icon n="type" s={15} /> Tipografía del perfil</span>
              <select value={t.sideFont ?? ""} onChange={(e) => set({ theme: { ...doc.theme, sideFont: e.target.value || undefined } })}><option value="">La del tema</option>{FONTS.map((f) => <option key={f}>{f}</option>)}</select></label>
          </> : <>
            <h1>{doc.name || doc.username}</h1>
            <p className="handle">@{doc.username}</p>
            {doc.headline && <p className="headline">{doc.headline}</p>}
            {doc.location && <p className="loc"><Icon n="pin" s={15} />{doc.location}</p>}
            {doc.openToWork && <p className="otw"><i aria-hidden />Disponible para trabajar</p>}
            {doc.bio && <p className="bio">{doc.bio}</p>}
            {doc.skills.length > 0 && <ul className="chips" aria-label="Habilidades">{doc.skills.map((s) => <li key={s}>{s}</li>)}</ul>}
            {doc.links.length > 0 && <ul className="links">{doc.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer"><Icon n={/github\.com/.test(l.url) ? "github" : "link"} s={16} />{l.label || host(l.url)}</a></li>)}</ul>}
          </>}
        </aside>

        <main className="pf-main" id="contenido">
          {edit && !doc.sections.length && (
            <div className="empty big">
              <h2>Tu portafolio está vacío</h2>
              <p>Crea una sección para agrupar tus proyectos y agrega el primero. Nada es público hasta que pulses «Publicar perfil».</p>
              <button className="btn" onClick={addSection}><Icon n="plus" s={16} />Crear mi primera sección</button>
            </div>
          )}
          {!edit && !doc.projects.length && <div className="empty"><h2>Aún no hay proyectos</h2><p>Vuelve pronto: {doc.name || doc.username} todavía está armando su portafolio.</p></div>}

          {visible.map((sec, si) => {
            const items = doc.projects.filter((p) => p.section === sec.id);
            return (
              <section key={sec.id} className="pf-sec" style={{ "--c": sec.color } as CSSProperties} aria-label={sec.name}>
                {edit ? (
                  <div className="sec-ed">
                    <input className="ed ed-h2" style={{ fontFamily: ff(sec.font) }} value={sec.name} onChange={(e) => upSec(sec.id, { name: e.target.value })} aria-label="Nombre de la sección" maxLength={40} />
                    <div className="sec-tools">
                      <label className="tool" title="Color de la sección"><input type="color" value={sec.color} onChange={(e) => upSec(sec.id, { color: e.target.value })} aria-label="Color de la sección" /></label>
                      <select className="tool" value={sec.layout} onChange={(e) => upSec(sec.id, { layout: e.target.value as Layout })} aria-label="Distribución">{Object.entries(LAYOUTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                      <select className="tool" value={sec.font ?? ""} onChange={(e) => upSec(sec.id, { font: e.target.value || undefined })} aria-label="Fuente de la sección"><option value="">Fuente del tema</option>{FONTS.map((f) => <option key={f}>{f}</option>)}</select>
                      <button className="icon-btn" disabled={si === 0} aria-label="Subir sección" title="Subir" onClick={() => set({ sections: swap(doc.sections, si, si - 1) })}><Icon n="up" s={16} /></button>
                      <button className="icon-btn" disabled={si === visible.length - 1} aria-label="Bajar sección" title="Bajar" onClick={() => set({ sections: swap(doc.sections, si, si + 1) })}><Icon n="down" s={16} /></button>
                      <button className="icon-btn" aria-label="Eliminar sección" title="Eliminar sección" onClick={() => askDeleteSection(sec)}><Icon n="trash" s={16} /></button>
                    </div>
                  </div>
                ) : <h2 style={{ fontFamily: ff(sec.font) }}>{sec.name}</h2>}

                <div className={"grid " + sec.layout}>
                  {items.map((p, pi) => {
                    const img = previewOf(p);
                    return (
                      <article className="card" key={p.id} style={{ "--c": p.accent } as CSSProperties}>
                        <div className="shot"><Shot key={img} p={p} src={img} alt={"Vista previa de " + p.name} /></div>
                        <div className="body">
                          <h3 style={{ fontFamily: ff(p.font) }}>
                            <ProjIcon p={p} />
                            {edit ? <span>{p.name}</span> : <a className="stretch" href={projectUrl(doc.username, p.slug)}>{p.name}</a>}
                          </h3>
                          <p className="tags"><span className="tag">{PLATFORM[p.platform]}</span><span className="tag">{RUNTIME[p.runtime]}</span></p>
                          {p.desc && <p className="desc">{p.desc}</p>}
                          {!edit && (p.live || p.repo) && (
                            <p className="acts">
                              {p.live && <a className="btn sm" href={p.live} target="_blank" rel="noreferrer"><Icon n="external" s={15} />Ver</a>}
                              {p.repo && <a className="ghost sm" href={p.repo} target="_blank" rel="noreferrer"><Icon n="github" s={15} />Código</a>}
                            </p>
                          )}
                        </div>
                        {edit && <>
                          <button className="stretch-btn" aria-label={"Editar " + p.name} onClick={() => setEditing(p.id)} />
                          <div className="card-tools">
                            <button className="icon-btn" aria-label={"Editar " + p.name} title="Editar" onClick={() => setEditing(p.id)}><Icon n="edit" s={16} /></button>
                            <button className="icon-btn" disabled={pi === 0} aria-label="Mover antes" title="Mover antes" onClick={() => moveProject(p, -1)}><Icon n="up" s={16} /></button>
                            <button className="icon-btn" disabled={pi === items.length - 1} aria-label="Mover después" title="Mover después" onClick={() => moveProject(p, 1)}><Icon n="down" s={16} /></button>
                            <button className="icon-btn" aria-label={"Eliminar " + p.name} title="Eliminar" onClick={() => askDeleteProject(p)}><Icon n="trash" s={16} /></button>
                          </div>
                        </>}
                      </article>
                    );
                  })}
                  {edit && (fullP
                    ? <div className="add-tile off" role="note"><span>Llegaste al máximo de {maxP} proyectos.</span></div>
                    : <button className="add-tile" onClick={() => addProject(sec)}><Icon n="plus" s={22} /><span>Agregar proyecto</span></button>)}
                </div>
              </section>
            );
          })}
          {edit && doc.sections.length > 0 && (fullS
            ? <p className="hint">Llegaste al máximo de {maxS} secciones.</p>
            : <button className="ghost add-sec" onClick={addSection}><Icon n="plus" s={16} />Agregar sección</button>)}
        </main>
      </div>

      {editingP && (
        <ProjectDialog key={editingP.id} p={editingP} sections={doc.sections} onChange={(patch) => upProj(editingP.id, patch)}
          onClose={() => setEditing(null)} onDelete={() => askDeleteProject(editingP)} />
      )}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
      {crop && <AvatarCropper file={crop} onCancel={() => setCrop(null)} onDone={(f) => { setCrop(null); uploadAvatar(f); }} />}
      {toast && <div className={"toast" + (toast.bad ? " bad" : "")} role={toast.bad ? "alert" : "status"}><Icon n={toast.bad ? "x" : "check"} s={16} />{toast.text}</div>}
    </div>
  );
}
