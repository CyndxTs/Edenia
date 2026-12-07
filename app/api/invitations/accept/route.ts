import { NextRequest, NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { pool } from "@/lib/db";
import { auth, quietSignups } from "@/lib/auth";
import { usernameProblem } from "@/services/accounts";

// Crea la cuenta desde un enlace de invitación: el correo ya está validado por el enlace.
// No se pide contraseña: luego se ingresa con un código por correo o se crea una en Mi cuenta.
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  if (b?.terms !== true) return NextResponse.json({ error: "Acepta los términos para continuar." }, { status: 400 });
  const token = String(b?.token ?? ""), u = String(b?.username ?? "").trim().toLowerCase();
  const inv = /^[\w-]{20,64}$/.test(token) && (await pool.query("select email::text from invitations where token_hash=$1 and accepted_at is null and expires_at > now()",
    [createHash("sha256").update(token).digest("hex")])).rows[0];
  if (!inv) return NextResponse.json({ error: "La invitación venció o ya se usó. Pide una nueva." }, { status: 410 });
  if ((await pool.query(`select 1 from "user" where lower(email)=lower($1)`, [inv.email])).rowCount) return NextResponse.json({ error: "Ese correo ya tiene una cuenta. Ingresa con él." }, { status: 409 });
  const why = await usernameProblem(u);
  if (why) return NextResponse.json({ error: why }, { status: 400 });

  const email = inv.email.toLowerCase(), password = randomBytes(24).toString("base64url");
  quietSignups.add(email);
  try {
    const r = await auth.api.signUpEmail({ body: { email, password, name: u, username: u } });
    await pool.query(`update "user" set "emailVerified"=true where id=$1`, [r.user.id]);
    const res = await auth.api.signInEmail({ body: { email, password }, asResponse: true });
    const out = NextResponse.json({ ok: true });
    for (const c of res.headers.getSetCookie()) out.headers.append("set-cookie", c);
    return out;
  } catch (e) {
    return NextResponse.json({ error: (e as { message?: string })?.message || "No se pudo crear la cuenta." }, { status: 400 });
  } finally {
    quietSignups.delete(email);
  }
}
