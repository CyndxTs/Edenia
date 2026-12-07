import { notFound } from "next/navigation";
import AdminPanel from "@/components/admin/AdminPanel";
import { requireAdmin } from "@/lib/admin";
import { listUsers } from "@/services/admin";
import { getSettings } from "@/services/settings";
export const dynamic = "force-dynamic";
export const metadata = { title: "Administración" };

export default async function P({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await requireAdmin();
  if (!me) notFound(); // no revela que la ruta existe
  const [settings, users, sp] = await Promise.all([getSettings(), listUsers({}, 0), searchParams]);
  return (
    <main className="admin">
      <h1>Administración</h1>
      <AdminPanel meId={me.user.id} settings={settings} users={users} tab={sp.tab === "usuarios" ? "usuarios" : "parametros"} />
    </main>
  );
}
