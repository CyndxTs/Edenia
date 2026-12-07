import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { pool } from "@/lib/db";
import { forbidden, requireAdmin } from "@/lib/admin";
import { sendMail } from "@/lib/mail";
import { getSettings } from "@/services/settings";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: NextRequest) {
  const me = await requireAdmin();
  if (!me) return forbidden();
  const email = String((await req.json().catch(() => ({})))?.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Escribe un correo válido." }, { status: 400 });
  if ((await pool.query(`select 1 from "user" where lower(email)=$1`, [email])).rowCount) return NextResponse.json({ error: "Ese correo ya tiene una cuenta." }, { status: 409 });

  const { invitation_hours: hours, send_invitations } = await getSettings();
  if (!send_invitations) return NextResponse.json({ error: "El envío de invitaciones está desactivado en Parámetros." }, { status: 409 });
  const token = randomBytes(24).toString("base64url");
  await pool.query("delete from invitations where email=$1 and accepted_at is null", [email]);
  await pool.query("insert into invitations (email, token_hash, invited_by, expires_at) values ($1,$2,$3, now() + make_interval(hours => $4))",
    [email, createHash("sha256").update(token).digest("hex"), me.user.id, hours]);
  const link = `${process.env.NEXT_PUBLIC_APP_URL ?? req.nextUrl.origin}/nueva-cuenta?invitacion=${token}`;
  let sent = true;
  try {
    await sendMail(email, "Te invitaron a Edenia", `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;background:#0b1230;color:#e8ebff;border-radius:16px">
      <p style="margin:0 0 24px;font-weight:700;font-size:18px">Edenia</p>
      <h1 style="margin:0 0 8px;font-size:22px">Te invitaron a crear tu portafolio</h1>
      <p style="margin:0 0 24px;color:#b8bfe8">Usa este enlace para crear tu cuenta con este correo. Vence en ${hours} horas.</p>
      <p style="margin:0 0 24px"><a href="${esc(link)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#6d4dff;color:#fff;text-decoration:none;font-weight:700">Crear mi cuenta</a></p>
      <p style="margin:0;color:#8f97c7;font-size:13px">Si no esperabas esta invitación, ignora este correo.</p></div>`);
  } catch { sent = false; }
  return NextResponse.json({ ok: true, sent, hours });
}
