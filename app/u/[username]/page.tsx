import { notFound } from "next/navigation";
import Portfolio from "@/components/Portfolio";
import { getUser } from "@/services/users.service";
export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await getUser(username);
  if (!user) notFound();
  return <Portfolio user={user} />;
}
