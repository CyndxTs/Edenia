import AuthForm from "@/components/AuthForm";
import { pool } from "@/lib/db";
export const dynamic = "force-dynamic";
export default async function P() {
  let restricted = true;
  try { const r = await pool.query("select value from app_settings where key='invite_only'"); restricted = r.rows[0]?.value !== false; } catch {}
  return <AuthForm mode="signup" restricted={restricted} />;
}
