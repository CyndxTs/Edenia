import { notFound } from "next/navigation";
import Detail from "@/components/Detail";
import { getUser } from "@/services/users.service";
export default async function Page({ params }: { params: Promise<{ username: string; project: string }> }) {
  const { username, project } = await params;
  const user = await getUser(username);
  const p = user?.projects.find((x) => x.id === project);
  if (!user || !p) notFound();
  return <Detail user={user} project={p} />;
}
