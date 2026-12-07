import { NextRequest, NextResponse } from "next/server";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { BUCKET, s3 } from "@/lib/s3";
import { keyOf, mediaUrl } from "@/services/media";
import { profileByUser } from "@/services/portfolio";

// Subidas: foto de perfil (en vivo), fondo, imagen de tarjeta y multimedia de proyectos (borrador hasta publicar).
// Las imágenes llegan ya recortadas/comprimidas desde el navegador; aquí solo se valida tipo y peso.
const IMG: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const VID: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm" };
const KINDS = {
  avatar: { dir: "avatars", types: IMG, max: 5 },
  background: { dir: "backgrounds", types: IMG, max: 5 },
  card: { dir: "cards", types: IMG, max: 1 },
  media: { dir: "media", types: { ...IMG, ...VID }, max: 8 },
} as const;
const MB = 1024 * 1024;
const drop = (key?: string | null) => key ? s3().send(new DeleteObjectCommand({ Bucket: BUCKET(), Key: key })).catch(() => {}) : Promise.resolve();

export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const p = await profileByUser(s.user.id);
  if (!p || s.user.role === "admin") return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  const form = await req.formData().catch(() => null);
  const kind = String(form?.get("kind") ?? "") as keyof typeof KINDS, f = form?.get("file");
  const k = KINDS[kind];
  if (!k) return NextResponse.json({ error: "Tipo de subida desconocido." }, { status: 400 });
  if (!(f instanceof File)) return NextResponse.json({ error: "Elige un archivo." }, { status: 400 });
  const ext = (k.types as Record<string, string>)[f.type];
  if (!ext) return NextResponse.json({ error: kind === "media" ? "Usa una imagen (JPG, PNG o WEBP) o un video corto (MP4 o WEBM)." : "Usa una imagen JPG, PNG o WEBP." }, { status: 400 });
  if (f.size > k.max * MB) return NextResponse.json({ error: `El archivo pesa más de ${k.max} MB.` }, { status: 400 });
  const key = `${k.dir}/${p.id}/${Date.now()}.${ext}`;
  try {
    await s3().send(new PutObjectCommand({ Bucket: BUCKET(), Key: key, Body: Buffer.from(await f.arrayBuffer()), ContentType: f.type }));
  } catch {
    return NextResponse.json({ error: "No se pudo subir el archivo. Revisa la configuración del almacenamiento." }, { status: 502 });
  }
  if (kind === "avatar") { await pool.query("update profiles set avatar_key=$2 where id=$1", [p.id, key]); await drop(p.avatar_key); }
  return NextResponse.json({ url: mediaUrl(key) });
}

export async function DELETE(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  if (req.nextUrl.searchParams.get("kind") !== "avatar") return NextResponse.json({ error: "Solo se puede quitar la foto de perfil." }, { status: 400 });
  const p = await profileByUser(s.user.id);
  if (!p) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  await pool.query("update profiles set avatar_key=null where id=$1", [p.id]);
  await drop(p.avatar_key ?? keyOf(undefined));
  return NextResponse.json({ ok: true });
}
