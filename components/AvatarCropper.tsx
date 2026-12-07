"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

const S = 280, OUT = 512, MAX = 5 * 1024 * 1024;
const toBlob = (c: HTMLCanvasElement, type: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q));

// Recorte circular antes de subir: arrastra para encuadrar, zoom con la barra, la rueda o + y −.
export default function AvatarCropper({ file, onCancel, onDone }: { file: File; onCancel: () => void; onDone: (f: File) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [src, setSrc] = useState("");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [err, setErr] = useState("");
  const [z, setZ] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    // La URL se crea y se libera dentro del mismo efecto (seguro aunque React lo ejecute dos veces).
    const url = URL.createObjectURL(file), i = new Image();
    let off = false;
    i.onload = () => { if (!off) { setSrc(url); setImg(i); } };
    i.onerror = () => { if (!off) setErr("No pudimos leer esa imagen. Prueba con una JPG, PNG o WEBP."); };
    i.src = url;
    return () => { off = true; URL.revokeObjectURL(url); };
  }, [file]);

  const base = img ? Math.max(S / img.naturalWidth, S / img.naturalHeight) : 1;
  const size = (zz: number) => (img ? { w: img.naturalWidth * base * zz, h: img.naturalHeight * base * zz } : { w: S, h: S });
  const clamp = (p: { x: number; y: number }, zz = z) => {
    const { w, h } = size(zz), mx = (w - S) / 2, my = (h - S) / 2;
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  };
  const zoom = (v: number) => { const zz = Math.min(3, Math.max(1, v)); setZ(zz); setPos((p) => clamp(p, zz)); };
  const { w, h } = size(z);

  async function done() {
    if (!img) return;
    setBusy(true);
    const c = document.createElement("canvas"); c.width = c.height = OUT;
    const k = OUT / S, ctx = c.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (S / 2 - w / 2 + pos.x) * k, (S / 2 - h / 2 + pos.y) * k, w * k, h * k);
    // Siempre comprimida: WEBP (o JPG si el navegador no lo soporta) y por debajo de 5 MB.
    let type = "image/webp", q = 0.9, b = await toBlob(c, type, q);
    if (!b || b.type !== type) { type = "image/jpeg"; b = await toBlob(c, type, q); }
    while (b && b.size > MAX && q > 0.4) { q -= 0.1; b = await toBlob(c, type, q); }
    setBusy(false);
    if (!b) return setErr("No se pudo procesar la imagen.");
    onDone(new File([b], "avatar." + (type === "image/webp" ? "webp" : "jpg"), { type }));
    ref.current?.close();
  }

  return (
    <dialog ref={ref} className="modal" aria-labelledby="crop-t" onClose={onCancel}>
      <div className="mbox crop">
        <button className="icon-btn mx" aria-label="Cerrar" onClick={() => ref.current?.close()}><Icon n="x" /></button>
        <header className="mhead left"><h2 id="crop-t">Ajusta tu foto</h2><p>Arrastra para encuadrar y usa el zoom.</p></header>
        {err ? <p role="alert" className="note bad">{err}</p> : (
          <>
            <div className="crop-stage" style={{ width: S, height: S }} tabIndex={0} role="application" aria-label="Encuadre de la foto: flechas para mover, + y − para el zoom"
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; }}
              onPointerMove={(e) => { const d = drag.current; if (d) setPos(clamp({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y })); }}
              onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
              onWheel={(e) => zoom(z - e.deltaY * 0.0015)}
              onKeyDown={(e) => {
                const m: Record<string, [number, number]> = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] };
                if (m[e.key]) { e.preventDefault(); setPos((p) => clamp({ x: p.x + m[e.key][0], y: p.y + m[e.key][1] })); }
                if (e.key === "+" || e.key === "=") zoom(z + 0.1);
                if (e.key === "-") zoom(z - 0.1);
              }}>
              {img && <img src={src} alt="" draggable={false} style={{ width: w, height: h, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }} />}
              <i className="crop-ring" aria-hidden />
            </div>
            <label className="rowf crop-zoom"><Icon n="image" s={16} /><input type="range" min={1} max={3} step={0.01} value={z} onChange={(e) => zoom(+e.target.value)} aria-label="Zoom" /><Icon n="image" s={22} /></label>
          </>
        )}
        <div className="row-end">
          <button className="ghost" onClick={() => ref.current?.close()}>Cancelar</button>
          <button className="btn" disabled={!img || busy} onClick={done}>{busy ? "Procesando…" : "Usar esta foto"}</button>
        </div>
      </div>
    </dialog>
  );
}
