import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { sha } from "@/lib/tokens";

// Enlace del aviso al correo anterior: devuelve el correo original y cierra todas las sesiones.
export async function POST(req: NextRequest) {
  const t = String((await req.json().catch(() => ({})))?.token ?? "");
  if (!/^[\w-]{20,64}$/.test(t)) return NextResponse.json({ error: "Enlace inválido." }, { status: 400 });
  const r = (await pool.query("select * from email_changes where recovery_hash=$1 and recovered_at is null and recovery_expires_at > now()", [sha(t)])).rows[0];
  if (!r) return NextResponse.json({ error: "El enlace venció o ya se usó." }, { status: 410 });
  const db = await pool.connect();
  try {
    await db.query("begin");
    if ((await db.query(`select 1 from "user" where lower(email)=lower($1) and id<>$2`, [r.old_email, r.user_id])).rowCount) throw new Error("taken");
    await db.query(`update "user" set email=$2, "emailVerified"=true, "updatedAt"=now() where id=$1`, [r.user_id, r.old_email]);
    await db.query(`delete from session where "userId"=$1`, [r.user_id]);
    await db.query("update email_changes set recovered_at=now() where user_id=$1 and recovery_hash is not null and recovered_at is null", [r.user_id]);
    await db.query("commit");
    return NextResponse.json({ ok: true, email: r.old_email });
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "No pudimos recuperar la cuenta automáticamente. Escríbele al administrador." }, { status: 409 });
  } finally {
    db.release();
  }
}
