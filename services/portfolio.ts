import { pool } from "@/lib/db";
import { avatarUrl } from "./media";
import type { Hit, Portfolio, Project } from "./types";

type Row = Record<string, any>;
const opt = <T,>(v: T | null | undefined) => (v === null || v === undefined || v === "" ? undefined : v);

const mapProject = (x: Row): Project => ({
  id: x.id, slug: x.slug, name: x.name, desc: x.summary, readme: x.readme_md, readmeSource: opt(x.readme_source_url),
  platform: x.platform, runtime: x.runtime, section: x.section_id, accent: x.accent, tech: x.tech,
  repo: opt(x.repo_url), live: opt(x.live_url), font: opt(x.title_font), previewPaths: x.preview_paths, iconMode: x.icon_mode, palette: x.palette,
});

const WITH_USER = `select p.*, u.role, coalesce(u.banned, false) as banned from profiles p join "user" u on u.id = p.auth_user_id`;
export const profileByUsername = async (u: string): Promise<Row | undefined> =>
  (await pool.query(`${WITH_USER} where p.username=$1`, [u.toLowerCase()])).rows[0];
// Lo que ve un visitante: publicado, activo, no deshabilitado por un admin y no administrador.
export const isPublic = (r: Row) => r.is_published && r.is_active && !r.banned && r.role !== "admin" && !!r.published_data;
export const profileByUser = async (authUserId: string): Promise<Row | undefined> =>
  (await pool.query(`${WITH_USER} where p.auth_user_id=$1`, [authUserId])).rows[0];

// Borrador: lo que el dueño edita. Lo ven solo él y la versión publicada se toma de aquí.
export async function loadDraft(p: Row): Promise<Portfolio> {
  const [s, r] = await Promise.all([
    pool.query("select id, name, color, layout, font from sections where profile_id=$1 order by position", [p.id]),
    pool.query("select * from projects where profile_id=$1 order by position", [p.id]),
  ]);
  return {
    username: p.username, name: p.display_name, headline: p.headline, bio: p.bio, location: p.location,
    avatar: p.avatar_key ? avatarUrl(p.avatar_key) : undefined, avatarColor: p.avatar_color ?? "#5b3df5",
    skills: p.skills, links: p.links, openToWork: p.open_to_work, theme: p.theme ?? {},
    sections: s.rows.map((x: Row) => ({ id: x.id, name: x.name, color: x.color, layout: x.layout, font: opt(x.font) })),
    projects: r.rows.map(mapProject),
  };
}

export async function oldUsernameTarget(u: string): Promise<string | undefined> {
  const r = await pool.query("select p.username from username_history h join profiles p on p.id=h.profile_id where h.old_username=$1", [u.toLowerCase()]);
  return r.rows[0]?.username;
}

// Búsqueda aproximada (pg_trgm) solo sobre portafolios publicados: "abc" encuentra "abd" pero no "ghk".
export async function searchProfiles(q: string, block = 0): Promise<{ items: Hit[]; hasMore: boolean }> {
  const like = q.replace(/[\\%_]/g, "\\$&") + "%";
  const r = await pool.query(
    `select p.username::text as username, p.published_data->>'name' as name, coalesce(p.published_data->>'headline','') as headline,
            p.published_data->>'avatar' as avatar, coalesce(p.published_data->>'avatarColor', p.avatar_color, '#5b3df5') as "avatarColor"
       from profiles p join "user" u on u.id = p.auth_user_id
      where p.is_published and p.is_active and p.published_data is not null and not coalesce(u.banned, false) and u.role is distinct from 'admin'
        and (p.username::text % $1 or (p.published_data->>'name') % $1 or p.username::text ilike $3 or (p.published_data->>'name') ilike $3)
      order by greatest(similarity(p.username::text, $1), similarity(p.published_data->>'name', $1)) desc, p.username
      limit 31 offset $2`,
    [q, block * 30, like],
  );
  return { items: r.rows.slice(0, 30).map((h: Row): Hit => ({ username: h.username, name: h.name, headline: h.headline, avatarColor: h.avatarColor, avatar: opt(h.avatar) })), hasMore: r.rows.length > 30 };
}
