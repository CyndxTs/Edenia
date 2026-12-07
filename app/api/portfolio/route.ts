import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { Bad, cleanPortfolio } from "@/services/clean";
import { slugify } from "@/services/media";
import { getSettings } from "@/services/settings";
import { getCatalog } from "@/services/catalog";
import { contentOf, loadDraft, profileByUser } from "@/services/portfolio";

const RESERVED_SLUGS = new Set(["editor"]);

// "Publicar perfil": guarda el borrador completo y lo convierte en la versión pública, en una sola transacción.
export async function PUT(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Tu sesión terminó. Ingresa de nuevo para publicar." }, { status: 401 });
  if (s.user.role === "admin") return NextResponse.json({ error: "Las cuentas de administración no tienen portafolio." }, { status: 403 });
  const prof = await profileByUser(s.user.id);
  if (!prof) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  if (!prof.is_active) return NextResponse.json({ error: "Reactiva tu cuenta en Mi cuenta para publicar." }, { status: 409 });

  const [cfg, cat, cnt, prevRows] = await Promise.all([
    getSettings(), getCatalog(),
    pool.query("select (select count(*) from projects where profile_id=$1)::int p, (select count(*) from sections where profile_id=$1)::int s", [prof.id]),
    pool.query("select id, cardinality(tech) t, cardinality(langs) l from projects where profile_id=$1", [prof.id]),
  ]);
  let c: ReturnType<typeof cleanPortfolio>;
  try {
    c = cleanPortfolio(await req.json(), {
      pid: prof.id, username: prof.username, tech: new Set(cat.tech), langs: new Set(cat.langs), maxTech: cfg.max_technologies, maxLangs: cfg.max_languages,
      prev: new Map(prevRows.rows.map((r) => [r.id, { tech: r.t, langs: r.l }])),
    });
  } catch (e) { return NextResponse.json({ error: e instanceof Bad ? e.message : "Los datos no son válidos." }, { status: 400 }); }
  // Si un admin baja un límite, quien ya tenía más conserva lo suyo pero no puede sumar.
  if (c.projects.length > Math.max(cfg.max_projects, cnt.rows[0].p)) return NextResponse.json({ error: `Puedes tener hasta ${cfg.max_projects} proyectos.` }, { status: 400 });
  if (c.sections.length > Math.max(cfg.max_sections, cnt.rows[0].s)) return NextResponse.json({ error: `Puedes tener hasta ${cfg.max_sections} secciones.` }, { status: 400 });

  const db = await pool.connect();
  try {
    await db.query("begin");
    await db.query("update profiles set headline=$2, bio=$3, links=$4, theme=$5 where id=$1", [prof.id, c.headline, c.bio, JSON.stringify(c.links), JSON.stringify(c.theme)]);
    const secIds = c.sections.map((x) => x.id);
    for (const [i, x] of c.sections.entries()) {
      await db.query(
        `insert into sections (id, profile_id, name, layout, style, position) values ($1,$2,$3,$4,$5,$6)
         on conflict (id) do update set name=excluded.name, layout=excluded.layout, style=excluded.style, position=excluded.position
         where sections.profile_id=excluded.profile_id`,
        [x.id, prof.id, x.name, x.layout, JSON.stringify(x.style), i],
      );
    }
    const ownS = await db.query("select count(*)::int n from sections where profile_id=$1 and id = any($2::uuid[])", [prof.id, secIds]);
    if (ownS.rows[0].n !== secIds.length) throw new Bad("Hay secciones que no te pertenecen.");

    const pIds = c.projects.map((p) => p.id);
    await db.query("delete from projects where profile_id=$1 and not (id = any($2::uuid[]))", [prof.id, pIds]);
    // Los proyectos existentes conservan su slug (sus enlaces no se rompen al renombrar).
    const prev = new Map<string, string>((await db.query("select id, slug from projects where profile_id=$1", [prof.id])).rows.map((r) => [r.id, r.slug]));
    const used = new Set<string>(RESERVED_SLUGS), slugs: Record<string, string> = {};
    for (const p of c.projects) { const k = prev.get(p.id); if (k && !used.has(k)) { used.add(k); slugs[p.id] = k; } }
    for (const p of c.projects) if (!slugs[p.id]) { const b = slugify(p.name); let k = b, n = 2; while (used.has(k)) k = `${b}-${n++}`; used.add(k); slugs[p.id] = k; }
    for (const [i, p] of c.projects.entries()) {
      await db.query(
        `insert into projects (id, profile_id, section_id, slug, name, summary, readme_md, readme_source_url, platforms, tech, langs, repo_url, live_url, preview_paths, media, style, position)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
         on conflict (id) do update set section_id=excluded.section_id, slug=excluded.slug, name=excluded.name, summary=excluded.summary, readme_md=excluded.readme_md,
           readme_source_url=excluded.readme_source_url, platforms=excluded.platforms, tech=excluded.tech, langs=excluded.langs, repo_url=excluded.repo_url,
           live_url=excluded.live_url, preview_paths=excluded.preview_paths, media=excluded.media, style=excluded.style, position=excluded.position
         where projects.profile_id=excluded.profile_id`,
        [p.id, prof.id, p.section, slugs[p.id], p.name, p.desc, p.readme, p.readmeSource, p.platforms, p.tech, p.langs, p.repo, p.live, p.previewPaths, JSON.stringify(p.media), JSON.stringify(p.style), i],
      );
    }
    const ownP = await db.query("select count(*)::int n from projects where profile_id=$1 and id = any($2::uuid[])", [prof.id, pIds]);
    if (ownP.rows[0].n !== pIds.length) throw new Bad("Hay proyectos que no te pertenecen.");
    await db.query("delete from sections where profile_id=$1 and not (id = any($2::uuid[]))", [prof.id, secIds]);
    await db.query("commit");
  } catch (e) {
    await db.query("rollback").catch(() => {});
    return NextResponse.json({ error: e instanceof Bad ? e.message : "No se pudo publicar. Intenta de nuevo." }, { status: e instanceof Bad ? 400 : 500 });
  } finally {
    db.release();
  }
  const fresh = await profileByUser(s.user.id);
  const draft = await loadDraft(fresh!);
  await pool.query("update profiles set is_published=true, published_at=now(), published_data=$2 where id=$1", [prof.id, JSON.stringify(contentOf(draft))]);
  return NextResponse.json({ ok: true, doc: draft });
}
