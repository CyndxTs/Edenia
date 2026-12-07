import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";

// Deshabilitar oculta y despublica el portafolio; reactivar no lo publica solo.
export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const active = (await req.json().catch(() => ({})))?.active === true;
  const r = await pool.query("update profiles set is_active=$2, is_published = is_published and $2 where auth_user_id=$1", [s.user.id, active]);
  return r.rowCount ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
}
