import Landing from "@/components/Landing";
import { getUser, previewOf } from "@/services/users.service";
export default async function Home() {
  const u = await getUser("cyndxts");
  const slabs = (u?.projects ?? []).map((p) => ({ name: p.name, img: previewOf(p), accent: p.accent }));
  return <Landing slabs={slabs} />;
}
