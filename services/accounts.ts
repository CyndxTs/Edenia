import { pool } from "@/lib/db";
export const USERNAME = /^[a-z0-9_]{3,20}$/;
// Devuelve el motivo por el que no se puede usar, o null si está libre. selfId excluye al propio usuario.
export async function usernameProblem(u: string, selfId?: string): Promise<string | null> {
  if (!USERNAME.test(u)) return "Usa de 3 a 20 caracteres: minúsculas, números y guion bajo.";
  const res = await pool.query("select value from app_settings where key='reserved_usernames'");
  if (((res.rows[0]?.value ?? []) as string[]).includes(u)) return "Ese nombre está reservado.";
  const t = await pool.query(
    `select 1 from "user" where lower(username)=$1 and id is distinct from $2::text
     union all select 1 from profiles where username=$1 and auth_user_id is distinct from $2::text
     union all select 1 from username_history h join profiles p on p.id=h.profile_id where h.old_username=$1 and p.auth_user_id is distinct from $2::text`,
    [u, selfId ?? null],
  );
  return t.rowCount ? "Ese usuario ya está en uso." : null;
}
export async function hasPassword(userId: string) {
  return !!(await pool.query(`select 1 from account where "userId"=$1 and "providerId"='credential' and password is not null`, [userId])).rowCount;
}
