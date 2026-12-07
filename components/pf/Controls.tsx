"use client";
import type { ReactNode } from "react";
import type { Fill } from "@/lib/theme";

// Controles compactos en lista vertical: etiqueta a la izquierda, control a la derecha.
export const Row = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <label className="crow"><span>{label}</span>{children}</label>
);
export const ColorRow = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <Row label={label}><span className="cpick"><code>{value}</code><input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} /></span></Row>
);
export const RangeRow = ({ label, value, min, max, unit = "", onChange }: { label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void }) => (
  <Row label={label}><span className="rpick"><input type="range" min={min} max={max} value={value} onChange={(e) => onChange(+e.target.value)} aria-label={label} /><code>{value}{unit}</code></span></Row>
);
export function SelectRow<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <Row label={label}><select value={value} onChange={(e) => onChange(e.target.value as T)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Row>;
}
export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => <button type="button" key={v} role="radio" aria-checked={value === v} aria-selected={value === v} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}
export function FillEditor({ value, onChange, label = "Relleno" }: { value: Fill; onChange: (f: Fill) => void; label?: string }) {
  return (
    <div className="clist">
      <Row label={label}><Seg label={label} value={value.kind} options={[["solid", "Sólido"], ["gradient", "Degradado"]]} onChange={(kind) => onChange({ ...value, kind })} /></Row>
      <ColorRow label={value.kind === "gradient" ? "Color 1" : "Color"} value={value.c1} onChange={(c1) => onChange({ ...value, c1 })} />
      {value.kind === "gradient" && <>
        <ColorRow label="Color 2" value={value.c2} onChange={(c2) => onChange({ ...value, c2 })} />
        <RangeRow label="Ángulo" value={value.ang} min={0} max={360} unit="°" onChange={(ang) => onChange({ ...value, ang })} />
      </>}
    </div>
  );
}
export const FONT_OPTS = (fonts: readonly string[], none = "La del tema"): [string, string][] => [["", none], ...fonts.map((f) => [f, f] as [string, string])];
