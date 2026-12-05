import { USERS } from "@/data/seed";
import type { Project, User } from "./types";
// SWAP (Supabase): reemplaza el cuerpo de cada función por una consulta; las firmas no cambian.
export async function getUser(username: string): Promise<User | null> {
  return USERS.find((u) => u.username === username.toLowerCase()) ?? null;
}
export async function searchUsers(q: string): Promise<User[]> {
  const s = q.trim().toLowerCase().replace(/^@/, "");
  return s ? USERS.filter((u) => u.username.includes(s) || u.name.toLowerCase().includes(s)) : USERS;
}
// Portada local si existe; si no, captura de la página principal (servicio gratuito de WordPress, sin clave).
// Hasta 3 rutas del sitio para la vista previa; la primera ("/") es la landing.
export const pathsOf = (p: Project): string[] => { const x = (p.previewPaths ?? ["/"]).filter(Boolean); return x.length ? x.slice(0, 3) : ["/"]; };
export function previewOf(p: Project, path = "/"): string {
  if (p.cover && path === "/") return p.cover;
  if (!p.live) return "";
  try { return `https://s0.wp.com/mshots/v1/${encodeURIComponent(new URL(path, p.live).toString())}?w=1200&h=750`; } catch { return ""; }
}
// Favicon del sitio desplegado (servicio gratuito de Google, sin clave). `icon` local tiene prioridad.
export function iconOf(p: Project): string {
  if (p.iconMode === "none") return "";
  if (p.icon) return p.icon;
  try { return p.live ? `https://www.google.com/s2/favicons?domain=${new URL(p.live).hostname}&sz=64` : ""; } catch { return ""; }
}
