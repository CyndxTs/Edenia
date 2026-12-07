import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
// Cancelar el alta con Google: si la cuenta no llegó a tener usuario, se borra del todo.
export async function DELETE() {
  const s = await getSession();
  if (!s) return NextResponse.json({ ok: true });
  if (s.user.username || s.user.role === "admin") return NextResponse.json({ error: "La cuenta ya está completa." }, { status: 409 });
  await pool.query(`delete from "user" where id=$1 and username is null and not exists (select 1 from profiles where auth_user_id=$1)`, [s.user.id]);
  return NextResponse.json({ ok: true });
}
