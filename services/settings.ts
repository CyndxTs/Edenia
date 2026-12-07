import { pool } from "@/lib/db";
import { DEFAULTS, validSetting, type Settings } from "./settings-def";
export * from "./settings-def";

export async function getSettings(): Promise<Settings> {
  const r = await pool.query("select key, value from app_settings").catch(() => null);
  const out: Record<string, unknown> = { ...DEFAULTS };
  for (const row of r?.rows ?? []) if (validSetting(row.key, row.value)) out[row.key] = row.value;
  return out as Settings;
}
