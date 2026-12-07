import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { usernameProblem } from "@/services/accounts";

// Cambia el usuario; el anterior queda reservado y redirige al nuevo.
export async function PATCH(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const u = String((await req.json().catch(() => ({})))?.username ?? "").trim().toLowerCase();
  const why = await usernameProblem(u, s.user.id);
  if (why) return NextResponse.json({ error: why }, { status: 400 });
  const db = await pool.connect();
  try {
    await db.query("begin");
    const p = (await db.query("select id, username::text as username from profiles where auth_user_id=$1", [s.user.id])).rows[0];
    if (p && p.username !== u) {
      await db.query("insert into username_history (old_username, profile_id) values ($1,$2) on conflict (old_username) do update set profile_id=excluded.profile_id, changed_at=now()", [p.username, p.id]);
      await db.query("delete from username_history where old_username=$1", [u]);
      await db.query("update profiles set username=$2, published_data = case when published_data is null then null else jsonb_set(published_data, '{username}', to_jsonb($2::text)) end where id=$1", [p.id, u]);
    }
    await db.query(`update "user" set username=$2, "displayUsername"=$2 where id=$1`, [s.user.id, u]);
    await db.query("commit");
    return NextResponse.json({ ok: true, username: u });
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "No se pudo cambiar el usuario." }, { status: 500 });
  } finally {
    db.release();
  }
}
