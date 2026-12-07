"use client";
import { useState, type CSSProperties } from "react";
import Icon from "./Icon";
import ProjIcon from "./ProjIcon";
import Shot from "./Shot";
import Markdown from "./Markdown";
import Backdrop from "./Backdrop";
import { pathsOf, previewOf } from "@/services/media";
import { ff, themeOf, themeVars } from "@/lib/theme";
import { PLATFORM, type Portfolio, type Project } from "@/services/types";
import { profileUrl } from "@/lib/paths";

type Slide = { kind: "shot" | "image" | "video"; src: string; label: string };

// Carrusel en 3D: la diapositiva activa al frente, las demás giradas a los lados. Clic para girar.
function Stage({ p, slides }: { p: Project; slides: Slide[] }) {
  const [cur, setCur] = useState(0), n = slides.length;
  if (!n) return <div className="dstage empty"><span className="shot-empty"><ProjIcon p={{ ...p, iconMode: "auto" }} size={56} /></span></div>;
  const go = (k: number) => setCur(((k % n) + n) % n);
  return (
    <div className="dstage" role="region" aria-roledescription="carrusel" aria-label="Vistas del proyecto"
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); }}>
      <div className="ring">
        {slides.map((s, i) => {
          let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
          const st = { "--d": d, "--ad": Math.abs(d), zIndex: 10 - Math.abs(d) } as CSSProperties;
          return (
            <button key={s.src} className={"slide" + (d === 0 ? " on" : "") + (Math.abs(d) > 1 ? " far" : "")} style={st} tabIndex={d === 0 ? 0 : -1}
              aria-label={d === 0 ? (n > 1 ? `${s.label}. Clic para ver la siguiente` : s.label) : `Ver ${s.label}`} disabled={n === 1}
              onClick={() => go(d === 0 ? cur + 1 : i)}>
              {s.kind === "video" ? <video src={s.src} muted loop autoPlay playsInline /> : s.kind === "image" ? <img src={s.src} alt="" /> : <Shot p={p} src={s.src} alt="" eager={i === 0} />}
              {s.kind === "shot" && <span className="slide-path">{s.label}</span>}
            </button>
          );
        })}
      </div>
      {n > 1 && (
        <div className="dstage-nav">
          <button className="icon-btn" aria-label="Anterior" onClick={() => go(cur - 1)}><Icon n="back" s={16} /></button>
          <span className="dots">{slides.map((s, i) => <button key={s.src} aria-label={"Ir a " + s.label} aria-current={i === cur} className={i === cur ? "on" : ""} onClick={() => go(i)} />)}</span>
          <button className="icon-btn flip" aria-label="Siguiente" onClick={() => go(cur + 1)}><Icon n="back" s={16} /></button>
        </div>
      )}
    </div>
  );
}

export default function ProjectDetail({ doc, p }: { doc: Portfolio; p: Project }) {
  const t = themeOf(doc.theme);
  const slides: Slide[] = [
    ...(p.live ? pathsOf(p).map((x) => ({ kind: "shot" as const, src: previewOf({ ...p, cover: undefined }, x), label: x === "/" ? "Inicio" : x })) : []),
    ...p.media.map((m, i) => ({ kind: m.kind, src: m.url, label: (m.kind === "video" ? "Video " : "Imagen ") + (i + 1) })),
  ].filter((s) => s.src);
  const chips = [...p.langs, ...p.tech];
  return (
    <div className="pf pf-reveal" style={{ ...themeVars(t), "--c": p.accent } as CSSProperties}>
      <Backdrop bg={t.bg} accent={t.acc} />
      <div className="detail">
        <div className="d-top">
          <a className="back big" href={profileUrl(doc.username)}><Icon n="back" s={18} /><span>Volver a <b>@{doc.username}</b></span></a>
        </div>
        <div className="d-grid">
          <aside className="d-panel" style={{ fontFamily: ff(t.font) }}>
            <header className="d-head">
              <h1 style={{ fontFamily: ff(p.font) }}><ProjIcon p={p} size={36} />{p.name}</h1>
              <p className="tags">{p.platforms.map((x) => <span className="tag" key={x}>{PLATFORM[x]}</span>)}</p>
              {p.desc && <p className="lead">{p.desc}</p>}
              {chips.length > 0 && <ul className="chips">{chips.map((c) => <li key={c}>{c}</li>)}</ul>}
              {(p.live || p.repo) && (
                <p className="acts">
                  {p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer"><Icon n="external" s={16} />Visitar sitio</a>}
                  {p.repo && <a className="ghost" href={p.repo} target="_blank" rel="noreferrer"><Icon n="github" s={16} />Código fuente</a>}
                </p>
              )}
            </header>
            <div className="d-readme" tabIndex={0} aria-label="README">
              {p.readme.trim() ? <Markdown md={p.readme} /> : <p className="hint">Este proyecto aún no tiene README.</p>}
            </div>
          </aside>
          <Stage p={p} slides={slides} />
        </div>
      </div>
    </div>
  );
}
