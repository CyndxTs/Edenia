import type { Project } from "./types";
// Utilidades puras: sirven en servidor y navegador.
export const mediaUrl = (key: string) => `/api/media/${key}`;
export const avatarUrl = mediaUrl;
export const keyOf = (url?: string) => url?.startsWith("/api/media/") ? url.slice("/api/media/".length) : undefined;
export const pathsOf = (p: Project): string[] => { const x = (p.previewPaths ?? ["/"]).filter(Boolean); return x.length ? x.slice(0, 3) : ["/"]; };
export function previewOf(p: Project, path = "/"): string {
  if (p.cover && path === "/") return p.cover;
  if (!p.live) return "";
  try { return `https://s0.wp.com/mshots/v1/${encodeURIComponent(new URL(path, p.live).toString())}?w=1280&h=800`; } catch { return ""; }
}
export function iconOf(p: Project): string {
  if (p.iconMode === "none") return "";
  if (p.icon) return p.icon;
  try { return p.live ? `https://www.google.com/s2/favicons?domain=${new URL(p.live).hostname}&sz=64` : ""; } catch { return ""; }
}
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "proyecto";
export const capitalize = (u: string) => (u ? u[0].toUpperCase() + u.slice(1) : u);
