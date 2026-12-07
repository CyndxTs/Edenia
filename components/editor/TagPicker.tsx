"use client";
import { useId, useMemo, useState } from "react";
import Icon from "../Icon";

// Elige del catálogo (sin texto libre). Flechas para moverte, Enter para agregar, Retroceso para quitar el último.
export default function TagPicker({ label, value, options, max, onChange, optional }:
  { label: string; value: string[]; options: string[]; max: number; onChange: (v: string[]) => void; optional?: boolean }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [hi, setHi] = useState(0);
  const id = useId(), full = value.length >= max;
  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    const rest = options.filter((o) => !value.includes(o));
    if (!n) return rest.slice(0, 40);
    return rest.filter((o) => o.toLowerCase().includes(n)).sort((a, b) => +!a.toLowerCase().startsWith(n) - +!b.toLowerCase().startsWith(n)).slice(0, 40);
  }, [q, options, value]);
  const add = (o: string) => { if (!full && o) { onChange([...value, o]); setQ(""); setHi(0); } };
  return (
    <div className="field tagpick">
      <span className="flabel">{label}{optional && <em> · opcional</em>}<small className="cnt">{value.length}/{max}</small></span>
      <div className={"tp-box" + (full ? " full" : "")}>
        {value.map((v) => (
          <span className="tp-chip" key={v}>{v}<button type="button" aria-label={"Quitar " + v} onClick={() => onChange(value.filter((x) => x !== v))}><Icon n="x" s={12} /></button></span>
        ))}
        {!full && (
          <input value={q} role="combobox" aria-expanded={open && list.length > 0} aria-controls={id} aria-label={label}
            placeholder={value.length ? "Agregar…" : "Busca y elige…"}
            onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
            onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h + 1, list.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); add(list[hi]); }
              else if (e.key === "Backspace" && !q && value.length) onChange(value.slice(0, -1));
              else if (e.key === "Escape" && open) { e.stopPropagation(); e.preventDefault(); setOpen(false); }
            }} />
        )}
        {full && <span className="tp-full">Máximo alcanzado</span>}
      </div>
      {open && !full && list.length > 0 && (
        <ul className="tp-list" id={id} role="listbox">
          {list.map((o, i) => (
            <li key={o} role="option" aria-selected={i === hi} className={i === hi ? "hi" : ""} onMouseDown={(e) => { e.preventDefault(); add(o); }} onMouseEnter={() => setHi(i)}>{o}</li>
          ))}
        </ul>
      )}
      {open && !full && q && !list.length && <p className="hint">No está en el catálogo.</p>}
    </div>
  );
}
