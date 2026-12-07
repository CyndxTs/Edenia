import { NextRequest, NextResponse } from "next/server";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSession } from "@/lib/session";
import { pool } from "@/lib/db";
import { BUCKET, s3 } from "@/lib/s3";
import { avatarUrl } from "@/services/media";
import { profileByUser } from "@/services/portfolio";

const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif" };

// Borra la foto anterior salvo que la versión publicada todavía la use.
async function dropOld(key: string | null, published: { avatar?: string } | null) {
  if (!key || published?.avatar === avatarUrl(key)) return;
  await s3().send(new DeleteObjectCommand({ Bucket: BUCKET(), Key: key })).catch(() => {});
}

export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa para cambiar tu foto." }, { status: 401 });
  const p = await profileByUser(s.user.id);
  if (!p) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  const f = (await req.formData().catch(() => null))?.get("file");
  if (!(f instanceof File)) return NextResponse.json({ error: "Elige una imagen." }, { status: 400 });
  const ext = EXT[f.type];
  if (!ext) return NextResponse.json({ error: "Usa una imagen PNG, JPG, WEBP o GIF." }, { status: 400 });
  if (f.size > 3 * 1024 * 1024) return NextResponse.json({ error: "La imagen pesa más de 3 MB." }, { status: 400 });
  const key = `avatars/${p.id}/${Date.now()}.${ext}`;
  try {
    await s3().send(new PutObjectCommand({ Bucket: BUCKET(), Key: key, Body: Buffer.from(await f.arrayBuffer()), ContentType: f.type }));
  } catch {
    return NextResponse.json({ error: "No se pudo subir la imagen. Revisa la configuración del almacenamiento." }, { status: 502 });
  }
  await pool.query("update profiles set avatar_key=$2 where id=$1", [p.id, key]);
  await dropOld(p.avatar_key, p.published_data);
  return NextResponse.json({ avatar: avatarUrl(key) });
}

export async function DELETE() {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: "Ingresa de nuevo." }, { status: 401 });
  const p = await profileByUser(s.user.id);
  if (!p) return NextResponse.json({ error: "Tu cuenta no tiene portafolio." }, { status: 404 });
  await pool.query("update profiles set avatar_key=null where id=$1", [p.id]);
  await dropOld(p.avatar_key, p.published_data);
  return NextResponse.json({ ok: true });
}
