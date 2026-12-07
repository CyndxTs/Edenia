"use client";
import { useEffect, useRef } from "react";
import Icon from "./Icon";
import { FONTS, PRESETS, type Theme } from "@/lib/theme";

type Props = { t: Theme; onChange: (p: Partial<Theme>) => void; onClose: () => void; accents: string[] };
const COLORS: [keyof Theme, string][] = [["bg1", "Fondo"], ["bg2", "Fondo 2"], ["card", "Tarjetas"], ["txt", "Texto"], ["acc", "Acento"], ["acc2", "Acento 2"]];

export default function AppearancePopover({ t, onChange, onClose, accents }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const c = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node) && !(e.target as HTMLElement).closest("[data-look]")) onClose(); };
    document.addEventListener("keydown", k); document.addEventListener("mousedown", c);
    return () => { document.removeEventListener("keydown", k); document.removeEventListener("mousedown", c); };
  }, [onClose]);
  return (
    <div className="look" ref={box} role="dialog" aria-label="Apariencia">
      <header><b>Apariencia</b><button className="icon-btn" aria-label="Cerrar" onClick={onClose}><Icon n="x" /></button></header>
      <h4>Estilos listos</h4>
      <div className="presets">
        {Object.entries(PRESETS).map(([k, v]) => (
          <button key={k} className="preset" onClick={() => onChange({ ...v, sideFont: t.sideFont })} style={{ background: `linear-gradient(${v.ang}deg, ${v.bg1}, ${v.bg2})`, color: v.txt, fontFamily: v.font }}>
            <i style={{ background: v.acc }} /><i style={{ background: v.acc2 }} />{k}
          </button>
        ))}
      </div>
      {accents.length > 0 && <>
        <h4>Colores de tus apps</h4>
        <div className="sws">{accents.map((c) => <button key={c} className="sw" title={c} aria-label={"Usar " + c + " como acento"} style={{ background: c }} onClick={() => onChange({ acc: c })} />)}</div>
      </>}
      <h4>Colores</h4>
      <div className="cgrid">{COLORS.map(([k, l]) => (
        <label key={k}><input type="color" value={t[k] as string} onChange={(e) => onChange({ [k]: e.target.value } as Partial<Theme>)} />{l}</label>
      ))}</div>
      <h4>Fondo y forma</h4>
      <label className="rowf">Ángulo<input type="range" min={0} max={360} value={t.ang} onChange={(e) => onChange({ ang: +e.target.value })} /></label>
      <label className="rowf">Redondeo<input type="range" min={0} max={32} value={t.rad} onChange={(e) => onChange({ rad: +e.target.value })} /></label>
      <label className="rowf">Borde de tarjetas<select value={t.border} onChange={(e) => onChange({ border: e.target.value as Theme["border"] })}><option value="solid">Sólido</option><option value="dashed">Punteado</option><option value="glow">Brillo</option></select></label>
      <label className="rowf">Fondo animado<span className="switch"><input type="checkbox" checked={t.animate} onChange={(e) => onChange({ animate: e.target.checked })} /><i /></span></label>
      <label className="rowf">Fuente general<select value={t.font} onChange={(e) => onChange({ font: e.target.value })}>{FONTS.map((f) => <option key={f} style={{ fontFamily: f }}>{f}</option>)}</select></label>
    </div>
  );
}
