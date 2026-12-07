import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { codeEmail, sendMail } from "@/lib/mail";
import { code6, EMAIL, sha } from "@/lib/tokens";

// Paso 1 del cambio de correo: código de 6 dígitos al correo NUEVO.
export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const email = String((await req.json().catch(() => ({})))?.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return NextResponse.json({ error: "Escribe un correo válido." }, { status: 400 });
  if (email === s.user.email.toLowerCase()) return NextResponse.json({ error: "Ese ya es tu correo." }, { status: 400 });
  if ((await pool.query(`select 1 from "user" where lower(email)=$1`, [email])).rowCount) return NextResponse.json({ error: "Ese correo ya pertenece a otra cuenta." }, { status: 409 });
  const recent = await pool.query("select 1 from email_changes where user_id=$1 and created_at > now() - interval '45 seconds' and confirmed_at is null", [s.user.id]);
  if (recent.rowCount) return NextResponse.json({ error: "Espera unos segundos antes de pedir otro código." }, { status: 429 });
  const code = code6();
  await pool.query("delete from email_changes where user_id=$1 and confirmed_at is null", [s.user.id]);
  await pool.query("insert into email_changes (user_id, old_email, new_email, code_hash, expires_at) values ($1,$2,$3,$4, now() + interval '10 minutes')",
    [s.user.id, s.user.email, email, sha(code)]);
  try {
    await sendMail(email, `${code} es tu código de Edenia`, codeEmail("Confirma tu nuevo correo", "Escribe este código en Edenia para usar este correo en tu cuenta.", code));
  } catch {
    return NextResponse.json({ error: "No pudimos enviar el código. Intenta de nuevo." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
