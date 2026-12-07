"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import ProjIcon from "./ProjIcon";
import TagInput from "./TagInput";
import Markdown from "./Markdown";
import { FONTS } from "@/lib/theme";
import { PLATFORM, RUNTIME, type Platform, type Project, type Runtime, type Section } from "@/services/types";

type Props = { p: Project; sections: Section[]; onChange: (patch: Partial<Project>) => void; onClose: () => void; onDelete: () => void };

export default function ProjectDialog({ p, sections, onChange, onClose, onDelete }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<"write" | "view">("write");
  const [busy, setBusy] = useState<"" | "readme" | "palette">("");
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const paths = [0, 1, 2].map((i) => p.previewPaths[i] ?? "");

  async function importReadme() {
    setBusy("readme"); setMsg(null);
    const r = await fetch("/api/readme?repo=" + encodeURIComponent(p.repo ?? "")).catch(() => null);
    const j = await r?.json().catch(() => null);
    setBusy("");
    if (!r?.ok) return setMsg({ text: j?.error ?? "No se pudo importar el README.", bad: true });
    onChange({ readme: j.md, readmeSource: j.source }); setTab("view"); setMsg({ text: "README importado. Puedes editarlo antes de guardar." });
  }
  async function extract() {
    setBusy("palette"); setMsg(null);
    const r = await fetch("/api/palette?url=" + encodeURIComponent(p.live ?? "")).then((x) => x.json()).catch(() => ({ colors: [] }));
    setBusy("");
    if (!r.colors?.length) return setMsg({ text: "No encontramos colores en ese sitio. Elige uno a mano.", bad: true });
    onChange({ palette: r.colors, accent: r.colors[0] });
  }

  return (
    <dialog ref={ref} className="modal" aria-labelledby="pd-t" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="mbox wide">
        <header className="pd-head">
          <ProjIcon p={p} size={32} />
          <h2 id="pd-t">{p.name || "Proyecto sin nombre"}</h2>
          <button className="icon-btn" aria-label="Cerrar" onClick={() => ref.current?.close()}><Icon n="x" /></button>
        </header>
        <div className="pd-body">
          <fieldset className="pd-grp">
            <legend>Lo básico</legend>
            <label className="fld">Nombre<input value={p.name} onChange={(e) => onChange({ name: e.target.value })} maxLength={80} required autoFocus /></label>
            <label className="fld">Resumen<textarea rows={2} value={p.desc} onChange={(e) => onChange({ desc: e.target.value })} maxLength={280} placeholder="Qué hace, en una o dos líneas." /></label>
            <div className="g3">
              <label className="fld">Sección<select value={p.section} onChange={(e) => onChange({ section: e.target.value })}>{sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
              <label className="fld">Tipo<select value={p.platform} onChange={(e) => onChange({ platform: e.target.value as Platform })}>{Object.entries(PLATFORM).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label className="fld">Dónde corre<select value={p.runtime} onChange={(e) => onChange({ runtime: e.target.value as Runtime })}>{Object.entries(RUNTIME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
            </div>
            <label className="fld">Tecnologías<TagInput label="Tecnologías" value={p.tech} onChange={(tech) => onChange({ tech })} placeholder="React, Supabase, Express" /><span className="hint">Separadas por comas.</span></label>
          </fieldset>

          <fieldset className="pd-grp">
            <legend>Enlaces</legend>
            <label className="fld">Sitio web<input type="url" inputMode="url" value={p.live ?? ""} onChange={(e) => onChange({ live: e.target.value || undefined })} placeholder="https://mi-app.com" /></label>
            <div className="fld">
              <label htmlFor="pd-repo">Repositorio</label>
              <div className="in-act">
                <input id="pd-repo" type="url" inputMode="url" value={p.repo ?? ""} onChange={(e) => onChange({ repo: e.target.value || undefined })} placeholder="https://github.com/usuario/repo" />
                <button type="button" className="ghost" disabled={!/github\.com\/[^/\s]+\/[^/\s]+/i.test(p.repo ?? "") || !!busy} onClick={importReadme}
                  title="Trae el README.md de este repositorio"><Icon n="github" s={16} />{busy === "readme" ? "Importando…" : "Importar README"}</button>
              </div>
              <span className="hint">Opcional. Las versiones descargables (APK, instaladores) van en sus releases.</span>
            </div>
            <div className="fld">Rutas de la vista previa
              <div className="g3">{paths.map((v, i) => (
                <input key={i} aria-label={"Ruta " + (i + 1)} value={v} placeholder={i ? "/otra-ruta" : "/"}
                  onChange={(e) => onChange({ previewPaths: paths.map((x, j) => (j === i ? e.target.value : x)).filter((x, j) => j === 0 || x) })} />
              ))}</div>
              <span className="hint">Hasta tres. La primera es la página principal del sitio.</span>
            </div>
          </fieldset>

          <fieldset className="pd-grp">
            <legend>Apariencia</legend>
            <div className="g3">
              <label className="fld">Icono junto al título<select value={p.iconMode} onChange={(e) => onChange({ iconMode: e.target.value as "auto" | "none" })}><option value="auto">El del sitio</option><option value="none">Ninguno</option></select></label>
              <label className="fld">Fuente del título<select value={p.font ?? ""} onChange={(e) => onChange({ font: e.target.value || undefined })}><option value="">La del tema</option>{FONTS.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}</select></label>
              <label className="fld">Color<span className="color-in"><input type="color" value={p.accent} onChange={(e) => onChange({ accent: e.target.value })} /><code>{p.accent}</code></span></label>
            </div>
            <div className="pal">
              <button type="button" className="ghost sm" disabled={!p.live || !!busy} onClick={extract}><Icon n="palette" s={16} />{busy === "palette" ? "Leyendo el sitio…" : "Tomar colores del sitio"}</button>
              <span className="sws">{p.palette.map((c) => <button type="button" key={c} className={"sw" + (c === p.accent ? " on" : "")} title={c} aria-label={"Usar " + c} style={{ background: c }} onClick={() => onChange({ accent: c })} />)}</span>
            </div>
          </fieldset>

          <fieldset className="pd-grp">
            <legend>README</legend>
            <div className="pd-tools">
              <div className="seg sm" role="tablist" aria-label="README">
                <button type="button" role="tab" aria-selected={tab === "write"} onClick={() => setTab("write")}>Escribir</button>
                <button type="button" role="tab" aria-selected={tab === "view"} onClick={() => setTab("view")}>Vista previa</button>
              </div>
            </div>
            {tab === "write"
              ? <textarea className="mono-ta" rows={12} value={p.readme} onChange={(e) => onChange({ readme: e.target.value })} placeholder="# Mi proyecto&#10;&#10;Escribe en Markdown o importa el README desde el campo Repositorio." aria-label="README en Markdown" />
              : <div className="md-box">{p.readme ? <Markdown md={p.readme} /> : <p className="hint">Aún no hay README.</p>}</div>}
          </fieldset>
          {msg && <p role={msg.bad ? "alert" : "status"} className={"note" + (msg.bad ? " bad" : "")}>{msg.text}</p>}
        </div>
        <footer className="pd-foot">
          <button type="button" className="ghost danger-t" onClick={onDelete}><Icon n="trash" s={16} />Eliminar proyecto</button>
          <button type="button" className="btn" onClick={() => ref.current?.close()}>Listo</button>
        </footer>
      </div>
    </dialog>
  );
}
