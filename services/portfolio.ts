import { pool } from "@/lib/db";
import { mediaUrl } from "./media";
import type { Hit, Portfolio, Project, Section } from "./types";

type Row = Record<string, any>;
const opt = <T,>(v: T | null | undefined) => (v === null || v === undefined || v === "" ? undefined : v);

const mapProject = (x: Row): Project => {
  const st = x.style ?? {};
  return {
    id: x.id, slug: x.slug, name: x.name, desc: x.summary, readme: x.readme_md, readmeSource: opt(x.readme_source_url),
    platforms: x.platforms, tech: x.tech, langs: x.langs, section: x.section_id,
    repo: opt(x.repo_url), live: opt(x.live_url), previewPaths: x.preview_paths, media: x.media ?? [],
    iconMode: st.iconMode ?? "auto", palette: st.palette ?? [], accent: st.accent ?? "#6d4dff", font: opt(st.font), card: opt(st.card),
  };
};
const mapSection = (x: Row): Section => {
  const st = x.style ?? {};
  return { id: x.id, name: x.name, layout: x.layout, font: opt(st.font), title: opt(st.title), divider: st.divider !== false, dcolor: opt(st.dcolor) };
};

const WITH_USER = `select p.*, u.role, coalesce(u.banned, false) as banned, u.email from profiles p join "user" u on u.id = p.auth_user_id`;
export const profileByUsername = async (u: string): Promise<Row | undefined> =>
  (await pool.query(`${WITH_USER} where p.username=$1`, [u.toLowerCase()])).rows[0];
export const profileByUser = async (authUserId: string): Promise<Row | undefined> =>
  (await pool.query(`${WITH_USER} where p.auth_user_id=$1`, [authUserId])).rows[0];
// Lo que ve un visitante: publicado, activo, no deshabilitado por un admin y no administrador.
export const isPublic = (r: Row) => r.is_published && r.is_active && !r.banned && r.role !== "admin" && !!r.published_data;

// Nombre para mostrar y foto son de la cuenta: se ven en vivo, sin esperar a publicar.
const live = (p: Row) => ({ username: p.username, name: p.display_name, avatar: p.avatar_key ? mediaUrl(p.avatar_key) : undefined, avatarColor: p.avatar_color ?? "#5b3df5" });
export const publicDoc = (p: Row): Portfolio => ({ ...(p.published_data as Portfolio), ...live(p) });

// Borrador: lo que el dueño edita.
export async function loadDraft(p: Row): Promise<Portfolio> {
  const [s, r] = await Promise.all([
    pool.query("select * from sections where profile_id=$1 order by position", [p.id]),
    pool.query("select * from projects where profile_id=$1 order by position", [p.id]),
  ]);
  return { ...live(p), headline: p.headline, bio: p.bio, links: p.links ?? [], theme: p.theme ?? {}, sections: s.rows.map(mapSection), projects: r.rows.map(mapProject) };
}
// Lo que se compara con la versión publicada (sin los datos en vivo).
export const contentOf = (d: Portfolio) => ({ headline: d.headline, bio: d.bio, links: d.links, theme: d.theme, sections: d.sections, projects: d.projects });

export async function oldUsernameTarget(u: string): Promise<string | undefined> {
  const r = await pool.query("select p.username from username_history h join profiles p on p.id=h.profile_id where h.old_username=$1", [u.toLowerCase()]);
  return r.rows[0]?.username;
}

// Búsqueda aproximada por nombre de usuario (pg_trgm), ordenada por cercanía: "abc" encuentra "abd" pero no "ghk".
export async function searchProfiles(q: string, block = 0): Promise<{ items: Hit[]; hasMore: boolean }> {
  const like = q.replace(/[\\%_]/g, "\\$&") + "%";
  const r = await pool.query(
    `select p.username::text as username, p.display_name as name, coalesce(p.published_data->>'headline','') as headline,
            p.avatar_key, coalesce(p.avatar_color, '#5b3df5') as "avatarColor",
            coalesce(jsonb_array_length(p.published_data->'projects'), 0) as projects
       from profiles p join "user" u on u.id = p.auth_user_id
      where p.is_published and p.is_active and p.published_data is not null and not coalesce(u.banned, false) and u.role is distinct from 'admin'
        and (p.username::text % $1 or p.username::text ilike $3)
      order by (p.username::text = $1) desc, similarity(p.username::text, $1) desc, p.username
      limit 31 offset $2`,
    [q, block * 30, like],
  );
  return {
    items: r.rows.slice(0, 30).map((h: Row): Hit => ({ username: h.username, name: h.name, headline: h.headline, avatarColor: h.avatarColor, projects: h.projects, avatar: h.avatar_key ? mediaUrl(h.avatar_key) : undefined })),
    hasMore: r.rows.length > 30,
  };
}
