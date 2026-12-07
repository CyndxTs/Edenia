import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { pool } from "@/lib/db";
import { getSession } from "@/lib/session";
import NewAccount from "@/components/NewAccount";
export const dynamic = "force-dynamic";
export const metadata = { title: "Crea tu cuenta" };

// Para quien llega con un enlace de invitación o entra con Google por primera vez: solo falta el usuario.
export default async function P({ searchParams }: { searchParams: Promise<{ invitacion?: string }> }) {
  const token = (await searchParams).invitacion;
  if (token) {
    const ok = /^[\w-]{20,64}$/.test(token) && (await pool.query("select email::text from invitations where token_hash=$1 and accepted_at is null and expires_at > now()",
      [createHash("sha256").update(token).digest("hex")])).rows[0];
    return <NewAccount mode="invite" token={token} email={ok ? ok.email : null} />;
  }
  const s = await getSession();
  if (!s) redirect("/?ingresar=1");
  if (s.user.username || s.user.role === "admin") redirect("/continuar");
  return <NewAccount mode="google" email={s.user.email} />;
}
