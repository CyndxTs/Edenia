"use client";
// Utilidades de archivos en el navegador: comprimir imágenes, validar videos cortos y subir.
const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q));

export async function compressImage(file: File, maxSide: number, maxBytes: number): Promise<File> {
  if (!/^image\/(png|jpe?g|webp|avif|bmp)$/.test(file.type)) throw new Error("Usa una imagen JPG, PNG o WEBP (no GIF).");
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error("No pudimos leer esa imagen.");
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d")!; ctx.imageSmoothingQuality = "high"; ctx.drawImage(bmp, 0, 0, c.width, c.height);
  let type = "image/webp", q = 0.86, b = await toBlob(c, type, q);
  if (!b || b.type !== type) { type = "image/jpeg"; b = await toBlob(c, type, q); }
  while (b && b.size > maxBytes && q > 0.35) { q -= 0.1; b = await toBlob(c, type, q); }
  if (!b || b.size > maxBytes) throw new Error("La imagen sigue siendo muy pesada. Prueba con otra.");
  return new File([b], "imagen." + (type === "image/webp" ? "webp" : "jpg"), { type });
}

export function videoDuration(file: File): Promise<number> {
  return new Promise((res, rej) => {
    const v = document.createElement("video"), u = URL.createObjectURL(file);
    v.preload = "metadata"; v.muted = true;
    v.onloadedmetadata = () => { URL.revokeObjectURL(u); res(v.duration); };
    v.onerror = () => { URL.revokeObjectURL(u); rej(new Error("No pudimos leer ese video.")); };
    v.src = u;
  });
}

export async function upload(kind: "avatar" | "background" | "card" | "media", file: File): Promise<string> {
  const fd = new FormData(); fd.append("kind", kind); fd.append("file", file);
  const r = await fetch("/api/upload", { method: "POST", body: fd }).catch(() => null);
  const j = await r?.json().catch(() => null);
  if (!r?.ok || !j?.url) throw new Error(j?.error ?? "No se pudo subir el archivo.");
  return j.url as string;
}
