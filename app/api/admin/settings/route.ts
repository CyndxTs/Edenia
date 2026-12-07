import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { forbidden, requireAdmin } from "@/lib/admin";
import { stable } from "@/lib/stable";
import { DEFAULTS, getSettings, SETTINGS, validSetting } from "@/services/settings";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await requireAdmin())) return forbidden();
  return NextResponse.json({ values: await getSettings() });
}

// Guarda solo el diff. Cada cambio trae el valor que el admin vio ("from"): si otro admin cambió esa
// misma clave mientras tanto, se rechaza esa clave en vez de pisarla. Las claves que no tocó no se envían.
export async function PATCH(req: NextRequest) {
  if (!(await requireAdmin())) return forbidden();
  const changes = (await req.json().catch(() => null))?.changes as Record<string, { from: unknown; to: unknown }> | undefined;
  const entries = Object.entries(changes ?? {});
  if (!entries.length) return NextResponse.json({ error: "No hay cambios." }, { status: 400 });
  for (const [k, c] of entries) if (!(k in SETTINGS) || !validSetting(k, c?.to)) return NextResponse.json({ error: `Valor inválido para «${k}».` }, { status: 400 });

  const db = await pool.connect();
  try {
    await db.query("begin");
    const conflicts: { key: string; current: unknown }[] = [];
    for (const [k, c] of entries) {
      const r = await db.query("select value from app_settings where key=$1 for update", [k]);
      const current = r.rows[0]?.value ?? (DEFAULTS as Record<string, unknown>)[k];
      if (stable(current) !== stable(c.from)) conflicts.push({ key: k, current });
    }
    if (conflicts.length) { await db.query("rollback"); return NextResponse.json({ error: "Otro administrador cambió algunos parámetros.", conflicts }, { status: 409 }); }
    for (const [k, c] of entries) await db.query("insert into app_settings (key, value) values ($1,$2) on conflict (key) do update set value=excluded.value", [k, JSON.stringify(c.to)]);
    await db.query("commit");
  } catch {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: "No se pudieron guardar los parámetros." }, { status: 500 });
  } finally {
    db.release();
  }
  return NextResponse.json({ values: await getSettings() });
}
