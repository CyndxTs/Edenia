import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";
import { profileUrl } from "@/lib/paths";
import { isPublic, oldUsernameTarget, profileByUsername, publicDoc } from "@/services/portfolio";
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ username: string }> };
const clean = (u: string) => decodeURIComponent(u).replace(/^@/, "").toLowerCase();
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: "@" + clean((await params).username) };
}

// Siempre la versión publicada, también para el dueño (su edición vive en /editor).
export default async function Page({ params }: Params) {
  const u = clean((await params).username);
  const row = await profileByUsername(u);
  if (!row) { const to = await oldUsernameTarget(u); if (to) redirect(profileUrl(to)); notFound(); }
  if (!isPublic(row)) notFound();
  return <Portfolio data={publicDoc(row)} />;
}
