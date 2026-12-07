import { pool } from "@/lib/db";
export type Catalog = { tech: string[]; langs: string[] };
export async function getCatalog(): Promise<Catalog> {
  const r = await pool.query("select kind, name from catalog order by lower(name)").catch(() => null);
  const out: Catalog = { tech: [], langs: [] };
  for (const x of r?.rows ?? []) (x.kind === "tech" ? out.tech : out.langs).push(x.name);
  return out;
}
