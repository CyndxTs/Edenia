import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Trae el README de un repositorio público y reescribe imágenes y enlaces relativos.
export async function GET(req: NextRequest) {
  if (!(await getSession())) return NextResponse.json({ error: "Ingresa para importar." }, { status: 401 });
  const m = (req.nextUrl.searchParams.get("repo") ?? "").match(/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?]|$)/i);
  if (!m) return NextResponse.json({ error: "Escribe la URL del repositorio de GitHub (github.com/usuario/repo)." }, { status: 400 });
  const [, owner, repo] = m;
  const h: Record<string, string> = { "user-agent": "Edenia", "x-github-api-version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) h.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const [info, raw] = await Promise.all([
    fetch(base, { headers: { ...h, accept: "application/vnd.github+json" }, signal: AbortSignal.timeout(8000) }).catch(() => null),
    fetch(base + "/readme", { headers: { ...h, accept: "application/vnd.github.raw" }, signal: AbortSignal.timeout(8000) }).catch(() => null),
  ]);
  if (raw?.status === 403 || raw?.status === 429) return NextResponse.json({ error: "GitHub limitó las consultas. Prueba en unos minutos." }, { status: 429 });
  if (!info?.ok || !raw?.ok) return NextResponse.json({ error: "No encontramos el README. ¿El repositorio es público?" }, { status: 404 });
  const branch = ((await info.json()) as { default_branch?: string }).default_branch ?? "main";
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/`;
  const blobBase = `https://github.com/${owner}/${repo}/blob/${branch}/`;
  const rel = (p: string) => p.replace(/^\.?\//, "");
  const isAbs = /^(?:[a-z]+:|#|\/\/)/i;
  const md = (await raw.text()).slice(0, 100_000)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)/g, (all, alt, src) => (isAbs.test(src) ? all : `![${alt}](${rawBase}${rel(src)}`))
    .replace(/(<img[^>]*\ssrc=["'])([^"']+)/gi, (all, pre, src) => (isAbs.test(src) ? all : pre + rawBase + rel(src)))
    .replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+)/g, (all, text, href) => (isAbs.test(href) ? all : `[${text}](${blobBase}${rel(href)}`));
  return NextResponse.json({ md, source: `https://github.com/${owner}/${repo}` });
}
