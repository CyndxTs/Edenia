import { pool } from "@/lib/db";
export { usernameRule, USERNAME_MAX } from "./username";
import { usernameRule } from "./username";

// Fijos en el código: nadie puede tomarlos.
export const RESERVED = new Set(["administrador", "admin", "administracion", "root", "soporte", "support", "api", "user", "users", "u",
  "buscar", "cuenta", "terminos", "privacidad", "login", "signup", "registro", "assets", "edenia", "sistema", "editor", "nueva_cuenta",
  "continuar", "recuperar", "null", "undefined"]);

// Devuelve el motivo por el que no se puede usar, o null si está libre. selfId excluye al propio usuario.
export async function usernameProblem(u: string, selfId?: string): Promise<string | null> {
  const rule = usernameRule(u);
  if (rule) return rule;
  if (RESERVED.has(u)) return "Ese nombre está reservado.";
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
