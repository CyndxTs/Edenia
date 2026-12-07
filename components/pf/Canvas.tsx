"use client";
import type { ReactNode } from "react";
import Avatar from "../Avatar";
import Icon from "../Icon";
import ProjIcon from "../ProjIcon";
import Shot from "../Shot";
import { LinksEditor, LinksView } from "./Links";
import { cardLook, sideLook, titleLook } from "@/lib/look";
import { ff, type Theme } from "@/lib/theme";
import { projectUrl } from "@/lib/paths";
import { previewOf } from "@/services/media";
import { BIO_MAX, HEADLINE_MAX, PLATFORM, type Portfolio, type Project, type Section } from "@/services/types";

export type Drag = {
  bind: (p: Project) => Record<string, unknown>;
  cardCls: (p: Project) => string;
  gridCls: (sid: string) => string;
  keys: (p: Project) => (e: React.KeyboardEvent) => void;
};
export type EditApi = {
  set: (p: Partial<Portfolio>) => void; photo: () => void;
  editSection: (s: Section) => void; moveSection: (i: number, d: -1 | 1) => void; deleteSection: (s: Section) => void; addSection: () => void;
  editProject: (p: Project) => void; deleteProject: (p: Project) => void; addProject: (s: Section) => void;
  fullP: boolean; fullS: boolean; maxP: number; maxS: number; drag: Drag; sideExtra?: ReactNode;
};

const cover = (p: Project) => p.media.find((m) => m.kind === "image")?.url ?? previewOf(p);

function Card({ p, t, username, e }: { p: Project; t: Theme; username: string; e?: EditApi }) {
  const chips = [...p.langs, ...p.tech];
  return (
    <article className={"card" + (e ? " " + e.drag.cardCls(p) : "")} data-pid={p.id} style={cardLook(p.card, t, p.accent)} {...(e ? e.drag.bind(p) : {})}>
      <div className="shot"><Shot key={cover(p)} p={p} src={cover(p)} alt={"Vista previa de " + p.name} /></div>
      <div className="body">
        <h3 style={{ fontFamily: ff(p.font) }}><ProjIcon p={p} />{e ? <span>{p.name}</span> : <a className="stretch" href={projectUrl(username, p.slug)}>{p.name}</a>}</h3>
        <p className="tags">{p.platforms.map((x) => <span className="tag" key={x}>{PLATFORM[x]}</span>)}</p>
        {p.desc && <p className="desc">{p.desc}</p>}
        {chips.length > 0 && <ul className="chips sm">{chips.slice(0, 4).map((c) => <li key={c}>{c}</li>)}{chips.length > 4 && <li>+{chips.length - 4}</li>}</ul>}
        {!e && (p.live || p.repo) && (
          <p className="acts">
            {p.live && <a className="btn sm" href={p.live} target="_blank" rel="noreferrer"><Icon n="external" s={15} />Ver</a>}
            {p.repo && <a className="ghost sm" href={p.repo} target="_blank" rel="noreferrer"><Icon n="github" s={15} />Código</a>}
          </p>
        )}
      </div>
      {e && <>
        <button className="stretch-btn" aria-label={`Editar ${p.name}. Mantén presionado para moverlo; Alt + flechas para reordenar.`} onClick={() => e.editProject(p)} onKeyDown={e.drag.keys(p)} />
        <div className="card-tools">
          <button className="icon-btn" aria-label={"Editar " + p.name} title="Editar" onClick={() => e.editProject(p)}><Icon n="edit" s={16} /></button>
          <button className="icon-btn" aria-label={"Eliminar " + p.name} title="Eliminar" onClick={() => e.deleteProject(p)}><Icon n="trash" s={16} /></button>
        </div>
      </>}
    </article>
  );
}

export default function Canvas({ doc, t, e }: { doc: Portfolio; t: Theme; e?: EditApi }) {
  const sections = doc.sections.filter((s) => e || doc.projects.some((p) => p.section === s.id));
  return (
    <div className="pf-wrap">
      <aside className="pf-side">
        <div className="side-card" style={{ ...sideLook(t.side), fontFamily: ff(t.side.font) }}>
          <div className="av-center">
            <Avatar name={doc.name || doc.username} color={doc.avatarColor} src={doc.avatar} size={128} />
            {e && <button className="av-pen" aria-label="Foto de perfil" title="Foto de perfil" onClick={e.photo}><Icon n="edit" s={15} /></button>}
          </div>
          <h1 className="pf-name">{doc.name || doc.username}</h1>
          <div className="handle-row">
            <span className="handle">@{doc.username}</span>
            {e ? <input className="ed ed-head" value={doc.headline} onChange={(x) => e.set({ headline: x.target.value.slice(0, HEADLINE_MAX) })} placeholder="A qué te dedicas" aria-label="A qué te dedicas" maxLength={HEADLINE_MAX} />
              : doc.headline && <span className="headline">{doc.headline}</span>}
          </div>
          {e ? <textarea className="ed ed-bio" value={doc.bio} onChange={(x) => e.set({ bio: x.target.value })} placeholder="Cuéntale a quien te visite quién eres y qué construyes." aria-label="Presentación" maxLength={BIO_MAX} rows={3} />
            : doc.bio && <p className="bio">{doc.bio}</p>}
          {e ? <LinksEditor links={doc.links} onChange={(links) => e.set({ links })} /> : <LinksView links={doc.links} />}
        </div>
        {e?.sideExtra}
      </aside>

      <main className="pf-main" id="contenido">
        {e && !doc.sections.length && (
          <div className="empty big">
            <h2>Tu portafolio está vacío</h2>
            <p>Crea una sección para agrupar tus proyectos y agrega el primero. Nada es público hasta que pulses «Publicar perfil».</p>
            <button className="btn" onClick={e.addSection}><Icon n="plus" s={16} />Crear mi primera sección</button>
          </div>
        )}
        {!e && !doc.projects.length && <div className="empty"><h2>Aún no hay proyectos</h2><p>{doc.name || doc.username} todavía está armando su portafolio.</p></div>}

        {sections.map((sec, si) => {
          const items = doc.projects.filter((p) => p.section === sec.id);
          const head = { fontFamily: ff(sec.font), ...titleLook(sec) };
          return (
            <section key={sec.id} className="pf-sec" aria-label={sec.name}>
              <div className="sec-head">
                {e ? <input className="ed ed-h2" style={head} value={sec.name} onChange={(x) => e.set({ sections: doc.sections.map((s) => (s.id === sec.id ? { ...s, name: x.target.value } : s)) })} aria-label="Nombre de la sección" maxLength={40} />
                  : <h2 style={head}>{sec.name}</h2>}
                {e && (
                  <div className="sec-tools">
                    <button className="icon-btn" aria-label={"Editar el estilo de " + sec.name} title="Estilo de la sección" onClick={() => e.editSection(sec)}><Icon n="edit" s={16} /></button>
                    <button className="icon-btn" disabled={si === 0} aria-label="Subir sección" title="Subir" onClick={() => e.moveSection(si, -1)}><Icon n="up" s={16} /></button>
                    <button className="icon-btn" disabled={si === sections.length - 1} aria-label="Bajar sección" title="Bajar" onClick={() => e.moveSection(si, 1)}><Icon n="down" s={16} /></button>
                    <button className="icon-btn" aria-label={"Eliminar " + sec.name} title="Eliminar sección" onClick={() => e.deleteSection(sec)}><Icon n="trash" s={16} /></button>
                  </div>
                )}
              </div>
              {sec.divider && <hr className="sec-div" style={{ background: sec.dcolor ?? t.acc }} />}
              <div className={"grid " + sec.layout + (e ? " " + e.drag.gridCls(sec.id) : "")} data-sid={sec.id}>
                {items.map((p) => <Card key={p.id} p={p} t={t} username={doc.username} e={e} />)}
                {e && (e.fullP
                  ? <div className="add-tile off" role="note"><span>Llegaste al máximo de {e.maxP} proyectos.</span></div>
                  : <button className="add-tile" onClick={() => e.addProject(sec)}><Icon n="plus" s={22} /><span>Agregar proyecto</span></button>)}
              </div>
            </section>
          );
        })}
        {e && doc.sections.length > 0 && (e.fullS
          ? <p className="hint">Llegaste al máximo de {e.maxS} secciones.</p>
          : <button className="ghost add-sec" onClick={e.addSection}><Icon n="plus" s={16} />Agregar sección</button>)}
      </main>
    </div>
  );
}
