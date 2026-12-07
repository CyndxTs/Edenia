import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
// Nombre para mostrar: es de la cuenta y se ve en vivo en el portafolio.
export async function PATCH(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const name = String((await req.json().catch(() => ({})))?.name ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
  if (!name) return NextResponse.json({ error: "Escribe un nombre." }, { status: 400 });
  const r = await pool.query("update profiles set display_name=$2 where auth_user_id=$1", [s.user.id, name]);
  return r.rowCount ? NextResponse.json({ ok: true, name }) : NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
}
