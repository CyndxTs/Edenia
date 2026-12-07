import { NextRequest, NextResponse } from "next/server";
import { searchProfiles } from "@/services/portfolio";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 40).toLowerCase().replace(/^@/, "");
  const block = Math.max(0, Math.floor(Number(req.nextUrl.searchParams.get("block")) || 0));
  return NextResponse.json(q ? await searchProfiles(q, block).catch(() => ({ items: [], hasMore: false })) : { items: [], hasMore: false });
}
