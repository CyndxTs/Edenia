import Recover from "@/components/Recover";
export const metadata = { title: "Recuperar cuenta" };
export default async function P({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <Recover token={(await searchParams).token ?? ""} />;
}
