import { ANIMS, BASE, FONTS, type Border, type Fill, type Theme } from "@/lib/theme";
import { APPS, BIO_MAX, HEADLINE_MAX, MEDIA_MAX, type App, type CardStyle, type Layout, type Link, type Media, type Platform } from "./types";

export class Bad extends Error {}
const HEX = /^#[0-9a-f]{6}$/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
type Any = Record<string, any>;
const BORDERS = ["none", "solid", "dashed", "glow"] as const;

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const hex = (v: unknown, d: string) => (typeof v === "string" && HEX.test(v) ? v.toLowerCase() : d);
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : []);
const font = (v: unknown) => (typeof v === "string" && (FONTS as readonly string[]).includes(v) ? v : undefined);
const one = <T extends string>(v: unknown, ok: readonly T[], d: T): T => (ok.includes(v as T) ? (v as T) : d);
const num = (v: unknown, min: number, max: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.round(Math.min(max, Math.max(min, v))) : d);
const fill = (f: Any | undefined, d: Fill): Fill => ({ kind: one(f?.kind, ["solid", "gradient"] as const, d.kind), c1: hex(f?.c1, d.c1), c2: hex(f?.c2, d.c2), ang: num(f?.ang, 0, 360, d.ang) });

// Solo archivos subidos por este perfil (la ruta incluye su id).
function own(v: unknown, prefix: string, pid: string, exts = "png|jpg|webp"): string | undefined {
  return typeof v === "string" && new RegExp(`^/api/media/${prefix}/${pid}/\\d+\\.(${exts})$`).test(v) ? v : undefined;
}
function url(v: unknown, what: string): string | null {
  let x = s(v, 400);
  if (!x) return null;
  if (!/^[a-z]+:\/\//i.test(x)) x = "https://" + x;
  try { const u = new URL(x); if ((u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".")) return u.toString(); } catch {}
  throw new Bad(`${what} no es un enlace válido.`);
}

export function cleanTheme(t: Any = {}, pid: string): Theme {
  const b = BASE, g = t?.bg ?? {}, sd = t?.side ?? {};
  const image = own(g.image, "backgrounds", pid);
  let mode = one(g.mode, ["animated", "gradient", "image"] as const, b.bg.mode);
  if (mode === "image" && !image) mode = "animated";
  return {
    font: font(t?.font) ?? b.font, txt: hex(t?.txt, b.txt), acc: hex(t?.acc, b.acc), acc2: hex(t?.acc2, b.acc2), card: hex(t?.card, b.card),
    rad: num(t?.rad, 0, 32, b.rad), border: one<Border>(t?.border, BORDERS, b.border),
    bg: { mode, anim: one(g.anim, Object.keys(ANIMS) as (keyof typeof ANIMS)[], b.bg.anim), c1: hex(g.c1, b.bg.c1), c2: hex(g.c2, b.bg.c2), c3: hex(g.c3, b.bg.c3),
      ang: num(g.ang, 0, 360, b.bg.ang), image, opacity: num(g.opacity, 10, 100, 100) },
    side: { font: font(sd.font), opacity: num(sd.opacity, 0, 100, b.side.opacity), rad: num(sd.rad, 0, 40, b.side.rad),
      border: one<Border>(sd.border, BORDERS, b.side.border), bcolor: hex(sd.bcolor, b.side.bcolor), fill: fill(sd.fill, b.side.fill) },
  };
}

function cleanCard(c: Any | undefined, pid: string): CardStyle | undefined {
  if (!c || typeof c !== "object") return undefined;
  const image = own(c.image, "cards", pid);
  let f = one(c.fill, ["solid", "gradient", "image"] as const, "solid");
  if (f === "image" && !image) f = "solid";
  return { fill: f, c1: hex(c.c1, BASE.card), c2: hex(c.c2, BASE.card), ang: num(c.ang, 0, 360, 160), image,
    border: one<Border>(c.border, BORDERS, "solid"), bfill: one(c.bfill, ["solid", "gradient"] as const, "solid"), b1: hex(c.b1, BASE.acc), b2: hex(c.b2, BASE.acc2) };
}

function cleanLinks(v: unknown): Link[] {
  const seen = new Set<string>();
  return arr(v).slice(0, 4).flatMap((l: Any) => {
    const app = l?.app as App;
    if (!(app in APPS) || seen.has(app)) return [];
    // Aceptan "@usuario", "usuario" o la URL completa: se guarda solo el usuario.
    const user = s(l?.user, 120).replace(/\/+$/, "").split("/").pop()!.replace(/^@/, "").replace(/[?#].*$/, "");
    if (!user) return [];
    if (!/^[A-Za-z0-9._-]{1,60}$/.test(user)) throw new Bad(`El usuario de ${APPS[app].label} no es válido.`);
    seen.add(app);
    return [{ app, user }];
  });
}

type Ctx = { pid: string; username: string; tech: Set<string>; langs: Set<string>; maxTech: number; maxLangs: number; prev: Map<string, { tech: number; langs: number }> };

export function cleanPortfolio(b: Any, c: Ctx) {
  if (!b || typeof b !== "object") throw new Bad("Datos inválidos.");
  const ids = new Set<string>();
  const sections = arr(b.sections).slice(0, 20).map((x: Any) => {
    if (!UUID.test(x?.id) || ids.has(x.id)) throw new Bad("Hay una sección con un identificador inválido.");
    ids.add(x.id);
    return { id: x.id as string, name: s(x.name, 40) || "Sección", layout: one<Layout>(x.layout, ["grid", "list", "featured"], "grid"),
      style: { font: font(x.font), title: x.title ? fill(x.title, { kind: "solid", c1: BASE.txt, c2: BASE.acc, ang: 90 }) : undefined,
        divider: x.divider !== false, dcolor: x.dcolor ? hex(x.dcolor, BASE.acc) : undefined } };
  });

  const pids = new Set<string>();
  const projects = arr(b.projects).map((p: Any) => {
    if (!UUID.test(p?.id) || pids.has(p.id)) throw new Bad("Hay un proyecto con un identificador inválido.");
    pids.add(p.id);
    const name = s(p.name, 80);
    if (!name) throw new Bad("Un proyecto no tiene nombre.");
    if (!ids.has(p.section)) throw new Bad(`«${name}» no está en ninguna sección.`);
    const pick = (v: unknown, set: Set<string>, max: number, prev: number, what: string) => {
      const x = [...new Set(arr(v).filter((t) => typeof t === "string" && set.has(t)))];
      if (x.length > Math.max(max, prev)) throw new Bad(`«${name}» puede tener hasta ${max} ${what}.`);
      return x;
    };
    const before = c.prev.get(p.id) ?? { tech: 0, langs: 0 };
    const platforms = [...new Set(arr(p.platforms).filter((x) => ["web", "mobile", "desktop", "cli"].includes(x)))] as Platform[];
    const paths = [...new Set(arr(p.previewPaths).map((x) => s(x, 120)).filter((x) => x.startsWith("/")))].slice(0, 3);
    let source: string | null = null;
    try { source = url(p.readmeSource, "La fuente del README"); } catch { source = null; }
    const media: Media[] = arr(p.media).slice(0, MEDIA_MAX).flatMap((m: Any) => {
      const u = own(m?.url, "media", c.pid, "jpg|webp|png|mp4|webm");
      return u ? [{ kind: /\.(mp4|webm)$/.test(u) ? "video" : "image", url: u } as Media] : [];
    });
    return {
      id: p.id as string, section: p.section as string, name, desc: s(p.desc, 280), readme: s(p.readme, 100_000), readmeSource: source,
      platforms: platforms.length ? platforms : (["web"] as Platform[]),
      tech: pick(p.tech, c.tech, c.maxTech, before.tech, "tecnologías"), langs: pick(p.langs, c.langs, c.maxLangs, before.langs, "lenguajes"),
      repo: url(p.repo, `El repositorio de «${name}»`), live: url(p.live, `El sitio de «${name}»`), previewPaths: paths.length ? paths : ["/"], media,
      style: { accent: hex(p.accent, BASE.acc), font: font(p.font), iconMode: one(p.iconMode, ["auto", "none"] as const, "auto"),
        palette: arr(p.palette).filter((x) => typeof x === "string" && HEX.test(x)).slice(0, 8).map((x: string) => x.toLowerCase()), card: cleanCard(p.card, c.pid) },
    };
  });

  return { headline: s(b.headline, HEADLINE_MAX), bio: s(b.bio, BIO_MAX), links: cleanLinks(b.links), theme: cleanTheme(b.theme, c.pid), sections, projects };
}
