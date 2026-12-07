import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProjectDetail from "@/components/ProjectDetail";
import { getSession } from "@/lib/session";
import { isPublic, loadDraft, profileByUsername } from "@/services/portfolio";
import type { Portfolio as Doc } from "@/services/types";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ username: string; project: string }> };
const clean = (u: string) => decodeURIComponent(u).replace(/^@/, "").toLowerCase();
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: (await params).project };
}

export default async function Page({ params }: Params) {
  const { username, project } = await params;
  const row = await profileByUsername(clean(username));
  if (!row) notFound();
  const s = await getSession();
  const owner = s?.user.id === row.auth_user_id && row.role !== "admin";
  const doc: Doc | null = owner ? await loadDraft(row) : isPublic(row) ? (row.published_data as Doc) : null;
  const p = doc?.projects.find((x) => x.slug === project);
  if (!doc || !p) notFound();
  return <ProjectDetail doc={doc} p={p} draft={owner} />;
}
