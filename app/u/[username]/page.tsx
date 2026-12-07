import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";
import { getSession } from "@/lib/session";
import { stable } from "@/lib/stable";
import { loadDraft, oldUsernameTarget, profileByUsername } from "@/services/portfolio";
import type { Portfolio as Doc } from "@/services/types";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ username: string }> };
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  return { title: "@" + username.toLowerCase() };
}

export default async function Page({ params }: Params) {
  const u = (await params).username.toLowerCase();
  const row = await profileByUsername(u);
  if (!row) { const to = await oldUsernameTarget(u); if (to) redirect("/@" + to); notFound(); }
  const s = await getSession();
  if (s?.user.id === row.auth_user_id) {
    const draft = await loadDraft(row);
    const pending = !row.is_published || stable(row.published_data) !== stable(draft);
    return <Portfolio data={draft} owner={{ published: row.is_published, pending, active: row.is_active }} />;
  }
  if (!row.is_active || !row.is_published || !row.published_data) notFound();
  return <Portfolio data={row.published_data as Doc} />;
}
