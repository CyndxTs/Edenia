import { NextRequest, NextResponse } from "next/server";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { BUCKET, s3 } from "@/lib/s3";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!/^(avatars|backgrounds|cards|media)\/[0-9a-f-]{36}\/\d+\.(png|jpg|webp|mp4|webm)$/.test(key)) return new NextResponse("No encontrado", { status: 404 });
  try {
    const r = await s3().send(new GetObjectCommand({ Bucket: BUCKET(), Key: key }));
    return new NextResponse(r.Body?.transformToWebStream() as ReadableStream, {
      headers: { "content-type": r.ContentType ?? "application/octet-stream", "cache-control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new NextResponse("No encontrado", { status: 404 });
  }
}
