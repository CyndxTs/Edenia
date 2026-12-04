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
export function previewOf(p: Project): string {
  if (p.cover) return p.cover;
  return p.live ? `https://s0.wp.com/mshots/v1/${encodeURIComponent(p.live)}?w=1200&h=750` : "";
}
// Favicon del sitio desplegado (servicio gratuito de Google, sin clave). `icon` local tiene prioridad.
export function iconOf(p: Project): string {
  if (p.icon) return p.icon;
  try { return p.live ? `https://www.google.com/s2/favicons?domain=${new URL(p.live).hostname}&sz=64` : ""; } catch { return ""; }
}
