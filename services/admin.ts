import { pool } from "@/lib/db";
import { avatarUrl } from "./media";

export type AdminUser = { id: string; name: string; email: string; username: string | null; role: string; banned: boolean; created: string;
  hidden: boolean; published: boolean; hasProfile: boolean; avatar?: string; avatarColor: string };
export type UserFilters = { q?: string; role?: string; status?: string; pub?: string };
const one = (v: string | null | undefined, ok: string[]) => (v && ok.includes(v) ? v : "all");

// Bloques de 30 (el panel los muestra de 10 en 10).
export async function listUsers(f: UserFilters, block = 0): Promise<{ items: AdminUser[]; hasMore: boolean }> {
  const q = (f.q ?? "").trim().slice(0, 60).toLowerCase();
  const role = one(f.role, ["user", "admin"]), status = one(f.status, ["active", "disabled", "hidden"]), pub = one(f.pub, ["published", "unpublished"]);
  const like = "%" + q.replace(/[\\%_]/g, "\\$&") + "%";
  const r = await pool.query(
    `select u.id, u.name, u.email, u.username, coalesce(u.role,'user') as role, coalesce(u.banned,false) as banned, u."createdAt" as created,
            p.is_active, p.is_published, p.avatar_key, p.avatar_color
       from "user" u left join profiles p on p.auth_user_id = u.id
      where ($1 = '' or u.username ilike $2 or u.name ilike $2 or u.email ilike $2)
        and ($3 = 'all' or ($3 = 'admin' and u.role = 'admin') or ($3 = 'user' and u.role is distinct from 'admin'))
        and ($4 = 'all' or ($4 = 'active' and not coalesce(u.banned,false) and coalesce(p.is_active,true))
                        or ($4 = 'disabled' and coalesce(u.banned,false)) or ($4 = 'hidden' and p.is_active = false))
        and ($5 = 'all' or ($5 = 'published' and u.role is distinct from 'admin' and coalesce(p.is_published,false))
                        or ($5 = 'unpublished' and u.role is distinct from 'admin' and not coalesce(p.is_published,false)))
      order by u."createdAt" desc, u.id
      limit 31 offset $6`,
    [q, like, role, status, pub, block * 30],
  );
  const items: AdminUser[] = r.rows.slice(0, 30).map((x) => ({
    id: x.id, name: x.name, email: x.email, username: x.username, role: x.role, banned: x.banned, created: new Date(x.created).toISOString(),
    hidden: x.is_active === false, published: !!x.is_published && x.role !== "admin", hasProfile: x.is_active !== null,
    avatar: x.avatar_key ? avatarUrl(x.avatar_key) : undefined, avatarColor: x.avatar_color ?? "#5b3df5",
  }));
  return { items, hasMore: r.rows.length > 30 };
}
