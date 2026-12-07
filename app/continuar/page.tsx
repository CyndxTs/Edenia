import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { editorUrl } from "@/lib/paths";
export const dynamic = "force-dynamic";
// Destino después de ingresar: administradores a su panel, usuarios a su editor, cuentas a medio crear a /nueva-cuenta.
export default async function P() {
  const s = await getSession();
  if (!s) redirect("/");
  if (s.user.role === "admin") redirect("/admin");
  if (!s.user.username) redirect("/nueva-cuenta");
  redirect(editorUrl(s.user.username));
}
