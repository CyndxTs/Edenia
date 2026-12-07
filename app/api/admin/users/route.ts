import { NextRequest, NextResponse } from "next/server";
import { forbidden, requireAdmin } from "@/lib/admin";
import { listUsers } from "@/services/admin";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return forbidden();
  const sp = req.nextUrl.searchParams;
  const block = Math.max(0, Math.floor(Number(sp.get("block")) || 0));
  return NextResponse.json(await listUsers({ q: sp.get("q") ?? "", role: sp.get("role") ?? "", status: sp.get("status") ?? "", pub: sp.get("pub") ?? "" }, block));
}
