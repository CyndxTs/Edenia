"use client";
import { useState, type CSSProperties } from "react";
import Icon from "./Icon";
import ProjIcon from "./ProjIcon";
import Shot from "./Shot";
import Markdown from "./Markdown";
import { pathsOf, previewOf } from "@/services/media";
import { ff, themeOf, themeVars } from "@/lib/theme";
import { PLATFORM, RUNTIME, type Portfolio, type Project } from "@/services/types";
import { profileUrl } from "@/lib/paths";

export default function ProjectDetail({ doc, p, draft }: { doc: Portfolio; p: Project; draft?: boolean }) {
  const [i, setI] = useState(0);
  const t = themeOf(doc.theme), paths = pathsOf(p), img = previewOf(p, paths[i] ?? "/");
  return (
    <div className="pf" style={{ ...themeVars(t), "--c": p.accent } as CSSProperties} data-anim={t.animate ? "on" : "off"}>
      <div className="pf-bg" aria-hidden><i /><i /><i /></div>
      <main className="detail">
        <a className="back" href={profileUrl(doc.username)}><Icon n="back" s={16} />{doc.name || doc.username}</a>
        {draft && <p className="note">Estás viendo tu borrador. Lo que cambies aquí se hace público al pulsar «Publicar perfil».</p>}
        <header className="d-head">
          <h1 style={{ fontFamily: ff(p.font) }}><ProjIcon p={p} size={44} />{p.name}</h1>
          <p className="tags"><span className="tag">{PLATFORM[p.platform]}</span><span className="tag">{RUNTIME[p.runtime]}</span>{p.tech.map((x) => <span className="tag soft" key={x}>{x}</span>)}</p>
          {p.desc && <p className="lead">{p.desc}</p>}
          {(p.live || p.repo) && (
            <p className="acts">
              {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer"><Icon n="external" s={16} />Ver</a>}
              {p.repo && <a className="ghost" href={p.repo} target="_blank" rel="noreferrer"><Icon n="github" s={16} />Código fuente</a>}
            </p>
          )}
        </header>
        {img && <>
          {paths.length > 1 && (
            <div className="seg sm" role="tablist" aria-label="Páginas del sitio">
              {paths.map((x, k) => <button key={x} role="tab" aria-selected={i === k} onClick={() => setI(k)}>{x}</button>)}
            </div>
          )}
          <div className="d-shot"><Shot key={img} p={p} src={img} alt={`Vista previa de ${p.name} en ${paths[i]}`} eager /></div>
        </>}
        {p.readme ? <article className="d-readme"><Markdown md={p.readme} /></article> : <p className="hint">Este proyecto aún no tiene README.</p>}
      </main>
    </div>
  );
}
