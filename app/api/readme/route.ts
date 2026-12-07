import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Importa el README.md del repositorio enlazado y deja rutas relativas como enlaces absolutos de GitHub.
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
  if (!info?.ok || !raw?.ok) return NextResponse.json({ error: "No encontramos un README.md. ¿El repositorio es público?" }, { status: 404 });

  const branch = ((await info.json()) as { default_branch?: string }).default_branch ?? "main";
  const rawBase = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/`;
  const blobBase = `https://github.com/${owner}/${repo}/blob/${branch}/`;
  const isAbs = /^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i;
  const IMG = /\.(png|jpe?g|gif|svg|webp|avif|bmp)(\?|#|$)/i;
  const rel = (p: string) => p.replace(/^\.?\//, "");
  // Imágenes: rutas relativas y enlaces /blob/ de GitHub (que no se ven como imagen) pasan a raw.
  const img = (src: string) => isAbs.test(src)
    ? src.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\//i, "https://raw.githubusercontent.com/$1/$2/")
    : rawBase + rel(src);
  const link = (href: string) => (isAbs.test(href) ? href : (IMG.test(href) ? rawBase : blobBase) + rel(href));

  const md = (await raw.text()).slice(0, 100_000)
    .replace(/!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?/g, (_a, alt, src) => `![${alt}](${img(src)}`)
    .replace(/(<(?:img|video)\b[^>]*?\s(?:src|poster)=["'])([^"']+)/gi, (_a, pre, src) => pre + img(src))
    .replace(/(<source\b[^>]*?\ssrcset=["'])([^"']+)/gi, (_a, pre, set: string) => pre + set.split(",").map((s) => { const [u, ...d] = s.trim().split(/\s+/); return [img(u), ...d].join(" "); }).join(", "))
    .replace(/(<a\b[^>]*?\shref=["'])([^"']+)/gi, (_a, pre, href) => pre + link(href))
    .replace(/(?<!!)\[([^\]]+)\]\(\s*<?([^)\s>]+)>?/g, (_a, text, href) => `[${text}](${link(href)}`)
    .replace(/^(\s*\[[^\]]+\]:\s*)(\S+)/gm, (_a, pre, href) => pre + link(href));
  return NextResponse.json({ md, source: `https://github.com/${owner}/${repo}` });
}
