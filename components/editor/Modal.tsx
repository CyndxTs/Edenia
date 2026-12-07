"use client";
import { useEffect, useRef, type ReactNode } from "react";
import Icon from "../Icon";

// Diálogo nativo: Escape, clic fuera y X cierran. size = sm | mid | lg.
export default function Modal({ title, onClose, children, foot, size = "mid", cls = "" }:
  { title: ReactNode; onClose: () => void; children: ReactNode; foot?: ReactNode; size?: string; cls?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close(); }, []);
  return (
    <dialog ref={ref} className="modal" aria-labelledby="md-t" onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className={`mbox ${size} ${cls}`}>
        <header className="mtop">
          <h2 id="md-t">{title}</h2>
          <button className="icon-btn" aria-label="Cerrar" onClick={onClose}><Icon n="x" s={18} /></button>
        </header>
        <div className="mbody">{children}</div>
        {foot && <footer className="mfoot">{foot}</footer>}
      </div>
    </dialog>
  );
}
