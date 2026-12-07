import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";
import { getSession } from "@/lib/session";
import { stable } from "@/lib/stable";
import { profileUrl } from "@/lib/paths";
import { isPublic, loadDraft, oldUsernameTarget, profileByUsername } from "@/services/portfolio";
import { getSettings } from "@/services/settings";
import type { Portfolio as Doc } from "@/services/types";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ username: string }> };
const clean = (u: string) => decodeURIComponent(u).replace(/^@/, "").toLowerCase();
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: "@" + clean((await params).username) };
}

export default async function Page({ params }: Params) {
  const u = clean((await params).username);
  const row = await profileByUsername(u);
  if (!row) { const to = await oldUsernameTarget(u); if (to) redirect(profileUrl(to)); notFound(); }
  const s = await getSession();
  // El dueño ve su borrador en modo editor; un administrador no tiene portafolio.
  if (s?.user.id === row.auth_user_id && row.role !== "admin") {
    const [draft, cfg] = await Promise.all([loadDraft(row), getSettings()]);
    const pending = !row.is_published || stable(row.published_data) !== stable(draft);
    return <Portfolio data={draft} owner={{ published: row.is_published, pending, active: row.is_active }} limits={{ projects: cfg.max_projects, sections: cfg.max_sections }} />;
  }
  if (!isPublic(row)) notFound();
  return <Portfolio data={row.published_data as Doc} />;
}
