"use client";
import { useState } from "react";
import Icon from "../Icon";
import { compressImage, upload, videoDuration } from "@/lib/files";
import { MEDIA_MAX, type Media } from "@/services/types";

// Hasta 3 imágenes o videos muy cortos (≤ 15 s, se reproducen en bucle y sin sonido). Clic para verlos en grande.
export default function MediaStrip({ value, onChange }: { value: Media[]; onChange: (m: Media[]) => void }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [view, setView] = useState<number | null>(null);
  async function add(f?: File) {
    if (!f) return;
    setBusy(true); setErr("");
    try {
      if (/^video\/(mp4|webm)$/.test(f.type)) {
        if (f.size > 8_000_000) throw new Error("El video pesa más de 8 MB.");
        if ((await videoDuration(f)) > 15.5) throw new Error("El video debe durar 15 segundos o menos.");
        onChange([...value, { kind: "video", url: await upload("media", f) }]);
      } else if (f.type.startsWith("video/")) throw new Error("Usa un video MP4 o WEBM.");
      else onChange([...value, { kind: "image", url: await upload("media", await compressImage(f, 1920, 2_500_000)) }]);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const move = (i: number, d: number) => { const m = [...value]; [m[i], m[i + d]] = [m[i + d], m[i]]; onChange(m); };
  const cur = view !== null ? value[view] : null;
  return (
    <div className="field">
      <span className="flabel">Imágenes y videos<small className="cnt">{value.length}/{MEDIA_MAX}</small></span>
      <div className="mstrip">
        {value.map((m, i) => (
          <div className="mthumb" key={m.url}>
            <button type="button" className="mt-open" onClick={() => setView(i)} aria-label={`Ver ${m.kind === "video" ? "video" : "imagen"} ${i + 1}`}>
              {m.kind === "video" ? <video src={m.url} muted loop autoPlay playsInline /> : <img src={m.url} alt="" />}
              {m.kind === "video" && <span className="mt-badge">Video</span>}
            </button>
            <div className="mt-tools">
              <button type="button" className="icon-btn" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Mover a la izquierda"><Icon n="back" s={13} /></button>
              <button type="button" className="icon-btn" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Quitar"><Icon n="trash" s={13} /></button>
              <button type="button" className="icon-btn flip" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Mover a la derecha"><Icon n="back" s={13} /></button>
            </div>
          </div>
        ))}
        {value.length < MEDIA_MAX && (
          <label className={"mt-add" + (busy ? " busy" : "")}>
            <Icon n={busy ? "refresh" : "plus"} s={20} /><span>{busy ? "Subiendo…" : "Agregar"}</span>
            <input type="file" hidden accept="image/png,image/jpeg,image/webp,video/mp4,video/webm" disabled={busy} onChange={(e) => { add(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        )}
      </div>
      <p className="hint">JPG, PNG o WEBP; videos MP4 o WEBM de hasta 15 s y 8 MB. Se muestran junto a las vistas previas de tu sitio.</p>
      {err && <p className="err" role="alert">{err}</p>}
      {cur && (
        <div className="lightbox" role="dialog" aria-label="Vista ampliada" onClick={() => setView(null)} onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setView(null); } }}>
          {cur.kind === "video" ? <video src={cur.url} muted loop autoPlay playsInline controls onClick={(e) => e.stopPropagation()} /> : <img src={cur.url} alt="" />}
          <button className="icon-btn lb-x" autoFocus aria-label="Cerrar" onClick={() => setView(null)}><Icon n="x" s={20} /></button>
        </div>
      )}
    </div>
  );
}
