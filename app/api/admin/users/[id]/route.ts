import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { forbidden, requireAdmin } from "@/lib/admin";
import { randomColor } from "@/lib/color";

const MSG: Record<string, string> = {
  make_admin: "Ahora es administrador. Su portafolio dejó de publicarse, pero no se borró.",
  make_user: "Ahora es usuario. Su portafolio quedó como borrador sin publicar.",
  disable: "Cuenta deshabilitada. Su portafolio quedó oculto y se cerraron sus sesiones.",
  enable: "Cuenta habilitada. Su portafolio vuelve a verse si estaba publicado.",
};

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await requireAdmin();
  if (!me) return forbidden();
  const { id } = await params;
  const action = String((await req.json().catch(() => ({})))?.action ?? "");
  if (!(action in MSG)) return NextResponse.json({ error: "Acción desconocida." }, { status: 400 });
  if (id === me.user.id) return NextResponse.json({ error: "No puedes cambiar tu propia cuenta desde aquí." }, { status: 400 });

  const db = await pool.connect();
  try {
    await db.query("begin");
    // Bloquea a los administradores activos para que dos admins no se quiten el rol a la vez.
    const admins = (await db.query(`select id from "user" where role='admin' and not coalesce(banned,false) for update`)).rows.map((r) => r.id as string);
    const t = (await db.query(`select id, name, username, role, coalesce(banned,false) banned from "user" where id=$1 for update`, [id])).rows[0];
    if (!t) { await db.query("rollback"); return NextResponse.json({ error: "La cuenta ya no existe." }, { status: 404 }); }
    const lastAdmin = t.role === "admin" && !t.banned && admins.filter((a) => a !== id).length === 0;
    if ((action === "make_user" || action === "disable") && lastAdmin) {
      await db.query("rollback");
      return NextResponse.json({ error: "Debe quedar al menos un administrador activo." }, { status: 409 });
    }
    if (action === "make_admin") {
      await db.query(`update "user" set role='admin' where id=$1`, [id]);
      await db.query("update profiles set is_published=false where auth_user_id=$1", [id]);
    } else if (action === "make_user") {
      await db.query(`update "user" set role='user' where id=$1`, [id]);
      if (t.username) await db.query("insert into profiles (auth_user_id, username, display_name, avatar_color) values ($1,$2,$3,$4) on conflict (auth_user_id) do nothing", [id, t.username, t.name || t.username, randomColor()]);
    } else if (action === "disable") {
      await db.query(`update "user" set banned=true, "banReason"='Deshabilitada por un administrador' where id=$1`, [id]);
      await db.query(`delete from session where "userId"=$1`, [id]);
    } else {
      await db.query(`update "user" set banned=false, "banReason"=null, "banExpires"=null where id=$1`, [id]);
    }
    await db.query("commit");
    return NextResponse.json({ ok: true, message: MSG[action] });
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "No se pudo aplicar el cambio." }, { status: 500 });
  } finally {
    db.release();
  }
}
