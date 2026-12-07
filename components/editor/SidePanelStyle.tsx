"use client";
import { useState } from "react";
import Icon from "../Icon";
import { ColorRow, FONT_OPTS, FillEditor, RangeRow, Row, Seg, SelectRow } from "../pf/Controls";
import { FONTS, type Border, type Side } from "@/lib/theme";

// Estilo del panel de datos personales (solo en el editor, debajo de la tarjeta).
export default function SidePanelStyle({ side, onChange }: { side: Side; onChange: (s: Side) => void }) {
  const [open, setOpen] = useState(false);
  const set = (p: Partial<Side>) => onChange({ ...side, ...p });
  return (
    <div className={"side-style" + (open ? " open" : "")}>
      <button className="side-style-h" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon n="palette" s={15} /><span>Estilo del panel</span><Icon n="down" s={15} />
      </button>
      {open && (
        <div className="side-style-b">
          <div className="clist">
            <SelectRow label="Fuente" value={side.font ?? ""} options={FONT_OPTS(FONTS)} onChange={(font) => set({ font: font || undefined })} />
            <RangeRow label="Opacidad" value={side.opacity} min={0} max={100} unit="%" onChange={(opacity) => set({ opacity })} />
            <RangeRow label="Esquinas" value={side.rad} min={0} max={40} unit="px" onChange={(rad) => set({ rad })} />
            <Row label="Borde"><Seg label="Borde del panel" value={side.border} options={[["none", "No"], ["solid", "Línea"], ["dashed", "Disc."], ["glow", "Brillo"]] as [Border, string][]} onChange={(border) => set({ border })} /></Row>
            {side.border !== "none" && <ColorRow label="Color del borde" value={side.bcolor} onChange={(bcolor) => set({ bcolor })} />}
          </div>
          <FillEditor label="Fondo" value={side.fill} onChange={(fill) => set({ fill })} />
        </div>
      )}
    </div>
  );
}
