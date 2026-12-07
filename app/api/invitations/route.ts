import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { pool } from "@/lib/db";
export const dynamic = "force-dynamic";
// Valida el enlace de invitación y devuelve el correo invitado para precargarlo en el registro.
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!/^[\w-]{20,64}$/.test(token)) return NextResponse.json({ error: "Enlace inválido." }, { status: 400 });
  const r = await pool.query("select email::text from invitations where token_hash=$1 and accepted_at is null and expires_at > now()",
    [createHash("sha256").update(token).digest("hex")]);
  return r.rowCount ? NextResponse.json({ email: r.rows[0].email }) : NextResponse.json({ error: "La invitación venció o ya se usó. Pide una nueva." }, { status: 404 });
}
