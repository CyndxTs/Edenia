import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { sameHash, sha, token } from "@/lib/tokens";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Paso 2: confirmar el código. Se cambia el correo y al ANTERIOR le llega un aviso con enlace para recuperar la cuenta.
export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const code = String((await req.json().catch(() => ({})))?.code ?? "");
  const r = (await pool.query("select * from email_changes where user_id=$1 and confirmed_at is null and expires_at > now() order by created_at desc limit 1", [s.user.id])).rows[0];
  if (!r) return NextResponse.json({ error: "El código venció. Pide uno nuevo." }, { status: 410 });
  if (r.attempts >= 5) return NextResponse.json({ error: "Demasiados intentos. Pide un código nuevo." }, { status: 429 });
  if (!/^\d{6}$/.test(code) || !sameHash(sha(code), r.code_hash)) {
    await pool.query("update email_changes set attempts = attempts + 1 where id=$1", [r.id]);
    return NextResponse.json({ error: "El código no es correcto." }, { status: 400 });
  }
  const rec = token();
  const db = await pool.connect();
  try {
    await db.query("begin");
    if ((await db.query(`select 1 from "user" where lower(email)=lower($1) and id<>$2`, [r.new_email, s.user.id])).rowCount) throw new Error("taken");
    await db.query(`update "user" set email=$2, "emailVerified"=true, "updatedAt"=now() where id=$1`, [s.user.id, r.new_email]);
    await db.query("update email_changes set confirmed_at=now(), recovery_hash=$2, recovery_expires_at=now() + interval '7 days' where id=$1", [r.id, sha(rec)]);
    await db.query("commit");
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "Ese correo ya pertenece a otra cuenta." }, { status: 409 });
  } finally {
    db.release();
  }
  const link = `${process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin}/recuperar?token=${rec}`;
  await sendMail(r.old_email, "Cambiaron el correo de tu cuenta de Edenia", `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;background:#0b1230;color:#e8ebff;border-radius:16px">
    <p style="margin:0 0 24px;font-weight:700;font-size:18px">Edenia</p>
    <h1 style="margin:0 0 8px;font-size:22px">El correo de tu cuenta cambió</h1>
    <p style="margin:0 0 24px;color:#b8bfe8">Ahora tu cuenta usa ${esc(r.new_email)}. Si no fuiste tú, recupera tu cuenta con este enlace durante los próximos 7 días: vuelve a tu correo y cierra todas las sesiones.</p>
    <p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#6d4dff;color:#fff;text-decoration:none;font-weight:700">Recuperar mi cuenta</a></p>
    <p style="margin:0;color:#8f97c7;font-size:13px">Si fuiste tú, puedes ignorar este correo.</p></div>`).catch(() => {});
  return NextResponse.json({ ok: true, email: r.new_email });
}
