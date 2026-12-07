import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ProjectDetail from "@/components/ProjectDetail";
import { isPublic, profileByUsername, publicDoc } from "@/services/portfolio";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ username: string; project: string }> };
const clean = (u: string) => decodeURIComponent(u).replace(/^@/, "").toLowerCase();
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: (await params).project };
}

export default async function Page({ params }: Params) {
  const { username, project } = await params;
  const row = await profileByUsername(clean(username));
  if (!row || !isPublic(row)) notFound();
  const doc = publicDoc(row), p = doc.projects.find((x) => x.slug === project);
  if (!p) notFound();
  return <ProjectDetail doc={doc} p={p} />;
}
