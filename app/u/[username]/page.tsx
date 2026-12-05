import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import Portfolio from "@/components/Portfolio";
import { getUser } from "@/services/users.service";
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await getUser(username);
  if (!user) notFound();
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  const me = (session?.user as { username?: string } | undefined)?.username?.toLowerCase();
  return <Portfolio user={user} isOwner={me === user.username} />;
}
