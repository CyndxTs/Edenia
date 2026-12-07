import { NextRequest, NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import net from "node:net";
import { getSession } from "@/lib/session";
export const dynamic = "force-dynamic";

// Defensa contra SSRF: solo http(s) públicos.
const priv = (ip: string) => (net.isIPv4(ip) ? /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) : /^(::1|fc|fd|fe80)/i.test(ip));
async function safe(u: URL) {
  if (!/^https?:$/.test(u.protocol)) return false;
  const r = await lookup(u.hostname, { all: true });
  return r.length > 0 && r.every((a) => !priv(a.address));
}
async function get(url: string) {
  let u = new URL(url);
  for (let i = 0; i < 3; i++) {
    if (!(await safe(u))) throw new Error("blocked");
    const r = await fetch(u, { redirect: "manual", signal: AbortSignal.timeout(6000), headers: { "user-agent": "EdeniaBot/1.0" } });
    const loc = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && loc) { u = new URL(loc, u); continue; }
    return { text: (await r.text()).slice(0, 600_000), url: u };
  }
  throw new Error("redirects");
}
const sat = (c: string) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255); return Math.max(...v) - Math.min(...v); };

export async function GET(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ colors: [] }, { status: 401 });
  try {
    const page = await get(req.nextUrl.searchParams.get("url") ?? "");
    const theme = page.text.match(/<meta[^>]+name=["']theme-color["'][^>]+content=["'](#[0-9a-f]{6})["']/i)?.[1]?.toLowerCase();
    const links = [...page.text.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi)].slice(0, 3).map((m) => new URL(m[1], page.url).toString());
    const css = (await Promise.all(links.map((l) => get(l).then((r) => r.text).catch(() => "")))).join(" ") + page.text;
    const n = new Map<string, number>();
    for (const m of css.matchAll(/#([0-9a-f]{6})\b/gi)) { const c = "#" + m[1].toLowerCase(); n.set(c, (n.get(c) ?? 0) + 1); }
    const top = [...n].filter(([c]) => sat(c) > 0.25).sort((a, b) => b[1] - a[1]).map(([c]) => c);
    return NextResponse.json({ colors: [...(theme ? [theme] : []), ...top.filter((c) => c !== theme)].slice(0, 6) });
  } catch {
    return NextResponse.json({ colors: [] });
  }
}
