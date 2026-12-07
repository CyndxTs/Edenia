import { headers } from "next/headers";
import { auth } from "./auth";
export type SessionUser = { id: string; email: string; name: string; username?: string | null; role?: string | null };
export async function getSession() {
  const s = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  return s ? { ...s, user: s.user as unknown as SessionUser } : null;
}
