"use client";
import Modal from "./Modal";
import { ColorRow, FONT_OPTS, FillEditor, Row, Seg, SelectRow } from "../pf/Controls";
import { FONTS, ff, type Theme } from "@/lib/theme";
import { titleLook } from "@/lib/look";
import { LAYOUTS, type Layout, type Section } from "@/services/types";

// Estilo de una sección. Los cambios se ven al instante detrás del modal.
export default function SectionModal({ sec, theme, onChange, onClose }: { sec: Section; theme: Theme; onChange: (s: Section) => void; onClose: () => void }) {
  const set = (p: Partial<Section>) => onChange({ ...sec, ...p });
  return (
    <Modal title={"Estilo de «" + sec.name + "»"} onClose={onClose} size="sm" cls="sec-modal"
      foot={<>
        <button className="ghost" onClick={() => set({ font: undefined, title: undefined, divider: true, dcolor: undefined, layout: "grid" })}>Restablecer</button>
        <button className="btn" onClick={onClose}>Listo</button>
      </>}>
      <p className="sec-sample" style={{ fontFamily: ff(sec.font), ...titleLook(sec) }}>{sec.name}</p>
      <div className="clist">
        <SelectRow label="Fuente del título" value={sec.font ?? ""} options={FONT_OPTS(FONTS)} onChange={(font) => set({ font: font || undefined })} />
        <Row label="Distribución"><Seg label="Distribución" value={sec.layout} options={Object.entries(LAYOUTS) as [Layout, string][]} onChange={(layout) => set({ layout })} /></Row>
        <Row label="Color del título"><Seg label="Color del título" value={sec.title ? "own" : "theme"} options={[["theme", "Del tema"], ["own", "Propio"]]}
          onChange={(v) => set({ title: v === "own" ? { kind: "solid", c1: theme.txt, c2: theme.acc, ang: 90 } : undefined })} /></Row>
      </div>
      {sec.title && <FillEditor label="Relleno del título" value={sec.title} onChange={(title) => set({ title })} />}
      <div className="clist">
        <Row label="Línea divisoria">
          <button type="button" role="switch" aria-checked={sec.divider} className="switch" onClick={() => set({ divider: !sec.divider })} aria-label="Línea divisoria"><i /></button>
        </Row>
        {sec.divider && <ColorRow label="Color de la línea" value={sec.dcolor ?? theme.acc} onChange={(dcolor) => set({ dcolor })} />}
      </div>
    </Modal>
  );
}
