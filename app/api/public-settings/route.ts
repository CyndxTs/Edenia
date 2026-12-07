import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await pool.query("select value from app_settings where key='invite_only'").catch(() => null);
  return NextResponse.json({ invite_only: r?.rows[0]?.value !== false });
}
