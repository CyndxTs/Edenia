"use client";
import { FaGithub, FaInstagram, FaLinkedin, FaYoutube } from "react-icons/fa6";
import Icon from "../Icon";
import { APPS, type App, type Link } from "@/services/types";

// Iconos de marca de Font Awesome Free (CC BY 4.0), con el color de cada red.
const ICONS = { github: FaGithub, linkedin: FaLinkedin, youtube: FaYoutube, instagram: FaInstagram } as const;
export function AppIcon({ app, size = 18 }: { app: App; size?: number }) {
  const I = ICONS[app];
  return <span className={"appi appi-" + app} aria-hidden><I size={size} /></span>;
}

export function LinksView({ links }: { links: Link[] }) {
  if (!links.length) return null;
  return (
    <ul className="links">
      {links.map((l) => (
        <li key={l.app}><a href={APPS[l.app].url(l.user)} target="_blank" rel="noreferrer" title={APPS[l.app].label}><AppIcon app={l.app} /><span>{l.user}</span></a></li>
      ))}
    </ul>
  );
}

// Redes fijas: GitHub, LinkedIn, YouTube e Instagram. Se escribe solo el usuario y se ordena a gusto.
export function LinksEditor({ links, onChange }: { links: Link[]; onChange: (l: Link[]) => void }) {
  const missing = (Object.keys(APPS) as App[]).filter((a) => !links.some((l) => l.app === a));
  const mv = (i: number, d: number) => { const c = [...links], j = i + d; if (j < 0 || j >= c.length) return; [c[i], c[j]] = [c[j], c[i]]; onChange(c); };
  return (
    <div className="links-ed">
      {links.map((l, i) => (
        <div className="link-row" key={l.app}>
          <AppIcon app={l.app} />
          <input className="ed" value={l.user} placeholder={`Tu usuario en ${APPS[l.app].label}`} aria-label={`Usuario de ${APPS[l.app].label}`} maxLength={60}
            onChange={(e) => onChange(links.map((x, j) => (j === i ? { ...x, user: e.target.value.replace(/\s/g, "") } : x)))} spellCheck={false} />
          <span className="link-tools">
            <button type="button" className="icon-btn" disabled={i === 0} aria-label={`Subir ${APPS[l.app].label}`} onClick={() => mv(i, -1)}><Icon n="up" s={15} /></button>
            <button type="button" className="icon-btn" disabled={i === links.length - 1} aria-label={`Bajar ${APPS[l.app].label}`} onClick={() => mv(i, 1)}><Icon n="down" s={15} /></button>
            <button type="button" className="icon-btn" aria-label={`Quitar ${APPS[l.app].label}`} onClick={() => onChange(links.filter((_, j) => j !== i))}><Icon n="x" s={15} /></button>
          </span>
        </div>
      ))}
      {missing.length > 0 && (
        <div className="link-add">
          {missing.map((a) => <button type="button" key={a} className="ghost sm" onClick={() => onChange([...links, { app: a, user: "" }])}><AppIcon app={a} size={15} />{APPS[a].label}</button>)}
        </div>
      )}
    </div>
  );
}
