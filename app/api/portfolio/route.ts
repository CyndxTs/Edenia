import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { Bad, cleanPortfolio } from "@/services/clean";
import { slugify } from "@/services/media";
import { getSettings } from "@/services/settings";

// Guarda el borrador completo del dueño en una transacción.
export async function PUT(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo para guardar." }, { status: 401 });
  if (s.user.role === "admin") return NextResponse.json({ error: "Las cuentas de administración no tienen portafolio." }, { status: 403 });
  const prof = (await pool.query("select id, username from profiles where auth_user_id=$1", [s.user.id])).rows[0];
  if (!prof) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });

  let c: ReturnType<typeof cleanPortfolio>;
  try { c = cleanPortfolio(await req.json(), prof.username); }
  catch (e) { return NextResponse.json({ error: e instanceof Bad ? e.message : "Los datos no son válidos." }, { status: 400 }); }
  // Si un admin baja el límite, quien ya tenía más conserva lo suyo pero no puede sumar.
  const [cfg, cnt] = await Promise.all([getSettings(), pool.query(
    "select (select count(*) from projects where profile_id=$1)::int p, (select count(*) from sections where profile_id=$1)::int s", [prof.id])]);
  const maxP = Math.max(cfg.max_projects, cnt.rows[0].p), maxS = Math.max(cfg.max_sections, cnt.rows[0].s);
  if (c.projects.length > maxP) return NextResponse.json({ error: `Puedes tener hasta ${cfg.max_projects} proyectos.` }, { status: 400 });
  if (c.sections.length > maxS) return NextResponse.json({ error: `Puedes tener hasta ${cfg.max_sections} secciones.` }, { status: 400 });

  const db = await pool.connect();
  try {
    await db.query("begin");
    await db.query(
      "update profiles set display_name=$2, headline=$3, bio=$4, location=$5, skills=$6, links=$7, open_to_work=$8, theme=$9 where id=$1",
      [prof.id, c.name, c.headline, c.bio, c.location, c.skills, JSON.stringify(c.links), c.openToWork, JSON.stringify(c.theme)],
    );
    const secIds = c.sections.map((x) => x.id);
    for (const [i, x] of c.sections.entries()) {
      await db.query(
        `insert into sections (id, profile_id, name, color, layout, font, position) values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set name=excluded.name, color=excluded.color, layout=excluded.layout, font=excluded.font, position=excluded.position
         where sections.profile_id=excluded.profile_id`,
        [x.id, prof.id, x.name, x.color, x.layout, x.font ?? null, i],
      );
    }
    const ownS = await db.query("select count(*)::int n from sections where profile_id=$1 and id = any($2::uuid[])", [prof.id, secIds]);
    if (ownS.rows[0].n !== secIds.length) throw new Bad("Hay secciones que no te pertenecen.");

    const pIds = c.projects.map((p) => p.id);
    await db.query("delete from projects where profile_id=$1 and not (id = any($2::uuid[]))", [prof.id, pIds]);
    // Los proyectos existentes conservan su slug (sus enlaces no se rompen al renombrar).
    const prev = new Map<string, string>((await db.query("select id, slug from projects where profile_id=$1", [prof.id])).rows.map((r) => [r.id, r.slug]));
    const used = new Set<string>(), slugs: Record<string, string> = {};
    for (const p of c.projects) { const k = prev.get(p.id); if (k && !used.has(k)) { used.add(k); slugs[p.id] = k; } }
    for (const p of c.projects) if (!slugs[p.id]) { const b = slugify(p.name); let k = b, n = 2; while (used.has(k)) k = `${b}-${n++}`; used.add(k); slugs[p.id] = k; }

    for (const [i, p] of c.projects.entries()) {
      await db.query(
        `insert into projects (id, profile_id, section_id, slug, name, summary, readme_md, readme_source_url, platform, runtime, repo_url, live_url, preview_paths, icon_mode, palette, accent, title_font, tech, position)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         on conflict (id) do update set section_id=excluded.section_id, slug=excluded.slug, name=excluded.name, summary=excluded.summary, readme_md=excluded.readme_md,
           readme_source_url=excluded.readme_source_url, platform=excluded.platform, runtime=excluded.runtime, repo_url=excluded.repo_url, live_url=excluded.live_url,
           preview_paths=excluded.preview_paths, icon_mode=excluded.icon_mode, palette=excluded.palette, accent=excluded.accent, title_font=excluded.title_font,
           tech=excluded.tech, position=excluded.position
         where projects.profile_id=excluded.profile_id`,
        [p.id, prof.id, p.section, slugs[p.id], p.name, p.desc, p.readme, p.readmeSource, p.platform, p.runtime, p.repo, p.live, p.previewPaths, p.iconMode, p.palette, p.accent, p.font ?? null, p.tech, i],
      );
    }
    const ownP = await db.query("select count(*)::int n from projects where profile_id=$1 and id = any($2::uuid[])", [prof.id, pIds]);
    if (ownP.rows[0].n !== pIds.length) throw new Bad("Hay proyectos que no te pertenecen.");
    await db.query("delete from sections where profile_id=$1 and not (id = any($2::uuid[]))", [prof.id, secIds]);
    await db.query("commit");
    return NextResponse.json({ ok: true, slugs });
  } catch (e) {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: e instanceof Bad ? e.message : "No se pudo guardar. Intenta de nuevo." }, { status: e instanceof Bad ? 400 : 500 });
  } finally {
    db.release();
  }
}
