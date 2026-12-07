import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { hasPassword } from "@/services/accounts";
import { profileByUser } from "@/services/portfolio";
import AccountPanel from "@/components/AccountPanel";
import { profileUrl } from "@/lib/paths";
export const dynamic = "force-dynamic";
export const metadata = { title: "Mi cuenta" };

export default async function P() {
  const s = await getSession();
  if (!s) redirect("/?ingresar=1");
  const [pw, prof, g] = await Promise.all([
    hasPassword(s.user.id),
    profileByUser(s.user.id),
    pool.query(`select 1 from account where "userId"=$1 and "providerId"='google'`, [s.user.id]),
  ]);
  const admin = s.user.role === "admin";
  return (
    <main className="narrow acct">
      <h1>Mi cuenta</h1>
      <p className="lead">{admin ? "Cuenta de administración." : <>Tu portafolio está en <a href={profileUrl(s.user.username ?? "")}>edenia/user/@{s.user.username}</a>.</>}</p>
      <AccountPanel email={s.user.email} name={s.user.name} username={s.user.username ?? ""} admin={admin} hasPassword={pw} google={!!g.rowCount}
        profile={prof ? { active: prof.is_active, published: prof.is_published } : null} />
    </main>
  );
}
