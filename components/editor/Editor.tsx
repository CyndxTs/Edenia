"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Canvas, { type EditApi } from "../pf/Canvas";
import Backdrop from "../Backdrop";
import Icon from "../Icon";
import PhotoModal from "../PhotoModal";
import ConfirmDialog, { type Ask } from "../ConfirmDialog";
import AppearanceModal from "./AppearanceModal";
import SidePanelStyle from "./SidePanelStyle";
import SectionModal from "./SectionModal";
import ProjectDialog from "./ProjectDialog";
import { useDrag } from "./useDrag";
import { themeOf, themeVars, type Theme } from "@/lib/theme";
import { stable } from "@/lib/stable";
import { profileUrl } from "@/lib/paths";
import type { Limits, OwnerState, Portfolio, Project, Section } from "@/services/types";

export type Catalog = { tech: string[]; langs: string[] };
const content = (d: Portfolio) => stable({ headline: d.headline, bio: d.bio, links: d.links, theme: d.theme, sections: d.sections, projects: d.projects });
const norm = (d: Portfolio): Portfolio => ({ ...d, theme: themeOf(d.theme) });

export default function Editor({ data, owner, catalog, limits }: { data: Portfolio; owner: OwnerState; catalog: Catalog; limits: Limits }) {
  const [base, setBase] = useState(() => norm(data));
  const [doc, setDoc] = useState(base);
  const [state, setState] = useState(owner);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [look, setLook] = useState(false), [photo, setPhoto] = useState(false);
  const [secId, setSecId] = useState<string | null>(null);
  const sec = doc.sections.find((s) => s.id === secId) ?? null;
  const [proj, setProj] = useState<{ p: Project; isNew: boolean } | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [busy, setBusy] = useState(false), [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null);
  const t = doc.theme as Theme;

  const dirty = useMemo(() => content(doc) !== content(base), [doc, base]);
  const status = !state.active ? "Cuenta desactivada" : dirty ? "Cambios sin publicar" : state.published ? (state.pending ? "Cambios sin publicar" : "Publicado") : "Sin publicar";
  const tone = status === "Publicado" ? "ok" : "warn";

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  const timer = useRef(0);
  function say(text: string, bad = false) { setToast({ text, bad }); clearTimeout(timer.current); timer.current = window.setTimeout(() => setToast(null), 3600); }

  const set = (p: Partial<Portfolio>) => setDoc((d) => ({ ...d, ...p }));
  const setProjects = (projects: Project[]) => set({ projects });
  const drag = useDrag(doc.projects, doc.sections, setProjects);
  const cnt = useMemo(() => {
    const has = new Set(base.projects.map((p) => p.id));
    return { p: Math.max(limits.projects, base.projects.length), s: Math.max(limits.sections, base.sections.length), known: has };
  }, [base, limits]);
  const maxP = cnt.p, maxS = cnt.s;

  function newSection() {
    const s: Section = { id: crypto.randomUUID(), name: doc.sections.length ? "Nueva sección" : "Proyectos", layout: "grid", divider: true };
    set({ sections: [...doc.sections, s] });
    setTimeout(() => document.querySelector<HTMLInputElement>(`.pf-sec:last-of-type .ed-h2`)?.select(), 0);
  }
  function newProject(s: Section) {
    const p: Project = {
      id: crypto.randomUUID(), slug: "", name: "", desc: "", readme: "", platforms: ["web"], tech: [], langs: [], section: s.id,
      previewPaths: ["/"], media: [], iconMode: "auto", palette: [], accent: t.acc,
    };
    setProj({ p, isNew: true });
  }
  function saveProject(p: Project) {
    setDoc((d) => d.projects.some((x) => x.id === p.id) ? { ...d, projects: d.projects.map((x) => (x.id === p.id ? p : x)) } : { ...d, projects: [...d.projects, p] });
    setProj(null);
  }
  const removeProject = (p: Project) => setAsk({
    title: `¿Eliminar «${p.name || "este proyecto"}»?`, text: "Se quitará de tu portafolio al publicar. Puedes deshacerlo con «Descartar cambios» antes de publicar.", yes: "Eliminar proyecto",
    onYes: () => { setDoc((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== p.id) })); setProj(null); },
  });
  function removeSection(s: Section) {
    const n = doc.projects.filter((p) => p.section === s.id).length;
    const go = () => setDoc((d) => ({ ...d, sections: d.sections.filter((x) => x.id !== s.id), projects: d.projects.filter((p) => p.section !== s.id) }));
    if (!n) return go();
    setAsk({ title: `¿Eliminar «${s.name}»?`, text: `También se eliminarán sus ${n === 1 ? "un proyecto" : n + " proyectos"}. Puedes deshacerlo con «Descartar cambios» antes de publicar.`, yes: "Eliminar sección", onYes: go });
  }
  function moveSection(i: number, dir: -1 | 1) {
    const s = [...doc.sections], j = i + dir;
    if (j < 0 || j >= s.length) return;
    [s[i], s[j]] = [s[j], s[i]];
    set({ sections: s });
  }

  async function publish() {
    if (busy) return;
    const empty = doc.projects.find((p) => !p.name.trim());
    if (empty) return say("Hay un proyecto sin nombre.", true);
    setBusy(true);
    const r = await fetch("/api/portfolio", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(doc) }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return say(j?.error ?? "No se pudo publicar. Revisa tu conexión.", true);
    const fresh = norm({ ...j.doc, avatar: doc.avatar });
    setBase(fresh); setDoc(fresh); setState((s) => ({ ...s, published: true, pending: false }));
    say("Tu perfil está publicado.");
  }
  const discard = () => setAsk({ title: "¿Descartar los cambios?", text: "Volverás a la última versión publicada de tu portafolio.", yes: "Descartar cambios", onYes: () => setDoc(base) });

  const api: EditApi = {
    set, photo: () => setPhoto(true), editSection: (s) => setSecId(s.id), moveSection, deleteSection: removeSection, addSection: newSection,
    editProject: (p) => setProj({ p, isNew: false }), deleteProject: removeProject, addProject: newProject,
    fullP: doc.projects.length >= maxP, fullS: doc.sections.length >= maxS, maxP, maxS, drag,
    sideExtra: <SidePanelStyle side={t.side} onChange={(side) => set({ theme: { ...t, side } })} />,
  };

  return (
    <div className={"pf editing" + (mode === "preview" ? " previewing" : "")} style={themeVars(t)}>
      <Backdrop bg={t.bg} accent={t.acc} />
      <div className="obar" role="toolbar" aria-label="Herramientas del editor">
        <div className="ob-l">
          <button className="ghost" onClick={() => setLook(true)} disabled={mode === "preview"}><Icon n="palette" s={16} /><span className="hide-m">Apariencia</span></button>
        </div>
        <div className="ob-c">
          <div className="seg" role="radiogroup" aria-label="Modo">
            <button role="radio" aria-checked={mode === "edit"} aria-selected={mode === "edit"} onClick={() => setMode("edit")}><Icon n="edit" s={15} />Editar</button>
            <button role="radio" aria-checked={mode === "preview"} aria-selected={mode === "preview"} onClick={() => setMode("preview")}><Icon n="eye" s={15} />Vista previa</button>
          </div>
        </div>
        <div className="ob-r">
          {state.published && !dirty && <a className="ghost icon-only hide-m" href={profileUrl(doc.username)} target="_blank" rel="noreferrer" title="Ver mi portafolio público" aria-label="Ver mi portafolio público"><Icon n="external" s={16} /></a>}
          <button className="ghost" onClick={discard} disabled={!dirty || busy}>Descartar<span className="hide-m"> cambios</span></button>
          <button className="btn" onClick={publish} disabled={busy || !state.active || (!dirty && state.published && !state.pending)}>{busy ? "Publicando…" : <>Publicar<span className="hide-m"> perfil</span></>}</button>
          <span className={"status " + tone} role="status" title={status}><i /><span className="hide-m">{status}</span></span>
        </div>
      </div>

      <Canvas doc={doc} t={t} e={mode === "edit" ? api : undefined} />

      {look && <AppearanceModal theme={t} onChange={(theme) => set({ theme })} onClose={() => setLook(false)} />}
      {photo && <PhotoModal name={doc.name || doc.username} color={doc.avatarColor} src={doc.avatar} onClose={() => setPhoto(false)}
        onChange={(avatar) => { setDoc((d) => ({ ...d, avatar })); setBase((d) => ({ ...d, avatar })); }} />}
      {sec && <SectionModal sec={sec} theme={t} onClose={() => setSecId(null)} onChange={(s) => { set({ sections: doc.sections.map((x) => (x.id === s.id ? s : x)) }); }} />}
      {proj && <ProjectDialog init={proj.p} isNew={proj.isNew} theme={t} catalog={catalog} limits={limits}
        prev={base.projects.find((x) => x.id === proj.p.id)} onSave={saveProject} onDelete={() => removeProject(proj.p)} onClose={() => setProj(null)} />}
      <ConfirmDialog ask={ask} onClose={() => setAsk(null)} />
      {toast && <div className={"toast" + (toast.bad ? " bad" : "")} role="status">{toast.text}</div>}
    </div>
  );
}
