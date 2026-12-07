import { NextResponse } from "next/server";
import { getSession } from "./session";
import { pool } from "./db";
// Solo administradores activos. Se verifica contra la BD en cada petición (no se confía en el cliente).
export async function requireAdmin() {
  const s = await getSession();
  if (!s || s.user.role !== "admin") return null;
  const r = await pool.query(`select 1 from "user" where id=$1 and role='admin' and not coalesce(banned,false)`, [s.user.id]);
  return r.rowCount ? s : null;
}
export const forbidden = () => NextResponse.json({ error: "Necesitas una cuenta de administración." }, { status: 403 });
