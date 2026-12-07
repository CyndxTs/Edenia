import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { hasPassword } from "@/services/accounts";
import { profileByUser } from "@/services/portfolio";
import { mediaUrl } from "@/services/media";
import AccountPanel from "@/components/AccountPanel";
export const dynamic = "force-dynamic";
export const metadata = { title: "Mi cuenta" };

export default async function P() {
  const s = await getSession();
  if (!s) redirect("/?ingresar=1");
  if (!s.user.username) redirect("/nueva-cuenta");
  const admin = s.user.role === "admin";
  const [pw, prof, g] = await Promise.all([
    hasPassword(s.user.id),
    admin ? undefined : profileByUser(s.user.id),
    pool.query(`select 1 from account where "userId"=$1 and "providerId"='google'`, [s.user.id]),
  ]);
  return (
    <main className="narrow acct">
      <h1>Mi cuenta</h1>
      <AccountPanel email={s.user.email} username={s.user.username} admin={admin} hasPassword={pw} google={!!g.rowCount}
        profile={prof ? { active: prof.is_active, name: prof.display_name ?? s.user.username, avatar: prof.avatar_key ? mediaUrl(prof.avatar_key) : undefined, color: prof.avatar_color ?? "#5b3df5" } : null} />
    </main>
  );
}
