import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { usernameProblem } from "@/services/accounts";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const u = (req.nextUrl.searchParams.get("u") ?? "").trim().toLowerCase();
  const s = await getSession();
  const why = await usernameProblem(u, s?.user.id).catch(() => "No pudimos comprobarlo. Intenta de nuevo.");
  return NextResponse.json(why ? { available: false, reason: why } : { available: true });
}
