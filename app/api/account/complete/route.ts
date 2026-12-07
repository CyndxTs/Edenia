import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { randomColor } from "@/lib/color";
import { usernameProblem } from "@/services/accounts";
import { capitalize } from "@/services/media";

// Primera entrada con Google: elegir usuario y aceptar los términos. Recién aquí se crea el perfil.
export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  if (s.user.role === "admin" || s.user.username) return NextResponse.json({ error: "Tu cuenta ya está completa." }, { status: 409 });
  const b = await req.json().catch(() => ({}));
  if (b?.terms !== true) return NextResponse.json({ error: "Acepta los términos para continuar." }, { status: 400 });
  const u = String(b?.username ?? "").trim().toLowerCase();
  const why = await usernameProblem(u, s.user.id);
  if (why) return NextResponse.json({ error: why }, { status: 400 });
  const db = await pool.connect();
  try {
    await db.query("begin");
    await db.query(`update "user" set username=$2, "displayUsername"=$2, name=$2 where id=$1`, [s.user.id, u]);
    await db.query("insert into profiles (auth_user_id, username, display_name, avatar_color) values ($1,$2,$3,$4) on conflict (auth_user_id) do nothing", [s.user.id, u, capitalize(u), randomColor()]);
    await db.query("commit");
    return NextResponse.json({ ok: true });
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "No se pudo crear tu cuenta." }, { status: 500 });
  } finally {
    db.release();
  }
}
