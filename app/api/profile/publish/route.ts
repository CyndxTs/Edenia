import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { loadDraft, profileByUser } from "@/services/portfolio";

// Publicar = tomar el borrador guardado como la nueva versión pública.
export async function POST() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa para publicar." }, { status: 401 });
  if (s.user.role === "admin") return NextResponse.json({ error: "Las cuentas de administración no tienen portafolio." }, { status: 403 });
  const p = await profileByUser(s.user.id);
  if (!p) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  if (!p.is_active) return NextResponse.json({ error: "Reactiva tu cuenta para publicar." }, { status: 409 });
  const snap = await loadDraft(p);
  await pool.query("update profiles set is_published=true, published_at=now(), published_data=$2 where id=$1", [p.id, JSON.stringify(snap)]);
  return NextResponse.json({ ok: true });
}
