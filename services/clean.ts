import { FONTS } from "@/lib/theme";
import type { Layout, Link, Platform, Runtime } from "./types";

export class Bad extends Error {}
const HEX = /^#[0-9a-f]{6}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Any = Record<string, any>;

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const hex = (v: unknown, d: string) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : d);
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const font = (v: unknown) => (typeof v === "string" && (FONTS as readonly string[]).includes(v) ? v : undefined);
const one = <T extends string>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
function url(v: unknown, what: string): string | null {
  let x = s(v, 400);
  if (!x) return null;
  if (!/^[a-z]+:\/\//i.test(x)) x = "https://" + x; // "github.com/x" también vale
  try { const u = new URL(x); if ((u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".")) return u.toString(); } catch {}
  throw new Bad(`${what} no es un enlace válido.`);
}

export function cleanTheme(t: Any = {}) {
  const o: Any = {};
  for (const k of ["bg1", "bg2", "acc", "acc2", "card", "txt"]) if (typeof t[k] === "string" && HEX.test(t[k])) o[k] = t[k].toLowerCase();
  if (Number.isFinite(t.ang)) o.ang = Math.round(Math.min(360, Math.max(0, t.ang)));
  if (Number.isFinite(t.rad)) o.rad = Math.round(Math.min(32, Math.max(0, t.rad)));
  if (typeof t.animate === "boolean") o.animate = t.animate;
  if (["solid", "dashed", "glow"].includes(t.border)) o.border = t.border;
  if (font(t.font)) o.font = font(t.font);
  if (font(t.sideFont)) o.sideFont = font(t.sideFont);
  return o;
}

export function cleanPortfolio(b: Any, username: string) {
  if (!b || typeof b !== "object") throw new Bad("Datos inválidos.");
  const links: Link[] = arr(b.links).slice(0, 8).map((l: Any, i: number) => {
    const u = url(l?.url, `El enlace ${i + 1}`);
    return u ? { label: s(l?.label, 30) || new URL(u).hostname.replace(/^www\./, ""), url: u } : null;
  }).filter((x): x is Link => !!x);

  const ids = new Set<string>();
  const sections = arr(b.sections).slice(0, 20).map((x: Any) => {
    if (!UUID.test(x?.id) || ids.has(x.id)) throw new Bad("Hay una sección con un identificador inválido.");
    ids.add(x.id);
    return { id: x.id as string, name: s(x.name, 40) || "Sección", color: hex(x.color, "#6d4dff"), layout: one<Layout>(x.layout, ["grid", "list", "featured"], "grid"), font: font(x.font) };
  });

  const pids = new Set<string>();
  const projects = arr(b.projects).map((p: Any) => {
    if (!UUID.test(p?.id) || pids.has(p.id)) throw new Bad("Hay un proyecto con un identificador inválido.");
    pids.add(p.id);
    const name = s(p.name, 80);
    if (!name) throw new Bad("Un proyecto no tiene nombre.");
    if (!ids.has(p.section)) throw new Bad(`«${name}» no está en ninguna sección.`);
    const paths = [...new Set(arr(p.previewPaths).map((x) => s(x, 120)).filter((x) => x.startsWith("/")))].slice(0, 3);
    let source: string | null = null;
    try { source = url(p.readmeSource, "La fuente del README"); } catch { source = null; }
    return {
      id: p.id as string, section: p.section as string, name, desc: s(p.desc, 280), readme: s(p.readme, 100_000), readmeSource: source,
      platform: one<Platform>(p.platform, ["web", "mobile", "desktop", "cli"], "web"), runtime: one<Runtime>(p.runtime, ["cloud", "on_device"], "cloud"),
      repo: url(p.repo, `El repositorio de «${name}»`), live: url(p.live, `El sitio de «${name}»`),
      previewPaths: paths.length ? paths : ["/"], iconMode: one(p.iconMode, ["auto", "none"] as const, "auto"),
      palette: arr(p.palette).filter((c) => typeof c === "string" && HEX.test(c)).slice(0, 8).map((c: string) => c.toLowerCase()),
      accent: hex(p.accent, "#6d4dff"), font: font(p.font), tech: arr(p.tech).map((t) => s(t, 30)).filter(Boolean).slice(0, 12),
    };
  });

  return {
    name: s(b.name, 60) || username, headline: s(b.headline, 120), bio: s(b.bio, 600), location: s(b.location, 80),
    skills: arr(b.skills).map((x) => s(x, 30)).filter(Boolean).slice(0, 20), links, openToWork: b.openToWork === true,
    theme: cleanTheme(b.theme), sections, projects,
  };
}
