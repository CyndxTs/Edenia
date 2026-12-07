"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Avatar from "./Avatar";
import AvatarCropper from "./AvatarCropper";
import { upload } from "@/lib/files";

// Foto de perfil: ver, cambiar (con recorte), descargar o quitar. Los cambios se guardan al instante.
export default function PhotoModal({ name, color, src, onClose, onChange }:
  { name: string; color: string; src?: string; onClose: () => void; onChange: (url?: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const [crop, setCrop] = useState<File | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  useEffect(() => { ref.current?.showModal(); }, []);
  async function save(f: File) {
    setBusy(true); setErr("");
    try { onChange(await upload("avatar", f)); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  async function remove() {
    setBusy(true); setErr("");
    const r = await fetch("/api/upload?kind=avatar", { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setErr("No se pudo quitar la foto.");
    onChange(undefined);
  }
  return (
    <dialog ref={ref} className="modal" aria-labelledby="ph-t" onClose={onClose} onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className="mbox photo">
        <button className="icon-btn mx" aria-label="Cerrar" onClick={() => ref.current?.close()}><Icon n="x" /></button>
        <h2 id="ph-t">Foto de perfil</h2>
        <div className="photo-big"><Avatar name={name} color={color} src={src} size={200} /></div>
        {err && <p role="alert" className="note bad">{err}</p>}
        <div className="photo-acts">
          <button className="btn" disabled={busy} onClick={() => input.current?.click()}><Icon n="upload" s={16} />{busy ? "Guardando…" : src ? "Cambiar foto" : "Subir foto"}</button>
          {src ? <a className="ghost" href={src} download={`${name}.webp`}><Icon n="down" s={16} />Descargar</a> : <button className="ghost" disabled><Icon n="down" s={16} />Descargar</button>}
          <button className="ghost danger-t" disabled={!src || busy} onClick={remove}><Icon n="trash" s={16} />Quitar foto</button>
        </div>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => {
          const f = e.target.files?.[0]; e.target.value = "";
          if (!f) return;
          if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) return setErr("Usa una imagen JPG, PNG o WEBP.");
          if (f.size > 25 * 1024 * 1024) return setErr("La imagen es demasiado grande (más de 25 MB).");
          setCrop(f);
        }} />
      </div>
      {crop && <AvatarCropper file={crop} onCancel={() => setCrop(null)} onDone={(f) => { setCrop(null); save(f); }} />}
    </dialog>
  );
}
