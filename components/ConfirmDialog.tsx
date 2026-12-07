"use client";
import { useEffect, useRef } from "react";
export type Ask = { title: string; text: string; yes: string; onYes: () => void; tone?: "danger" | "normal" } | null;
export default function ConfirmDialog({ ask, onClose }: { ask: Ask; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (ask) ref.current?.showModal(); else ref.current?.close(); }, [ask]);
  return (
    <dialog ref={ref} className="modal" role="alertdialog" aria-labelledby="cf-t" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      {ask && (
        <div className="mbox sm">
          <h2 id="cf-t">{ask.title}</h2>
          <p>{ask.text}</p>
          <div className="row-end">
            <button className="ghost" autoFocus onClick={onClose}>Cancelar</button>
            <button className={ask.tone === "normal" ? "btn" : "danger"} onClick={() => { ask.onYes(); onClose(); }}>{ask.yes}</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
