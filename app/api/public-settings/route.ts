import { NextResponse } from "next/server";
import { getSettings } from "@/services/settings";
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ invite_only: (await getSettings()).invite_only });
}
