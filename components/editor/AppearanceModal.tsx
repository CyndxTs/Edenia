"use client";
import { useRef, useState } from "react";
import Modal from "./Modal";
import Icon from "../Icon";
import { ColorRow, RangeRow, Row, Seg, SelectRow } from "../pf/Controls";
import { ANIMS, FONTS, PRESETS, ff, type Anim, type Border, type Theme } from "@/lib/theme";
import { compressImage, upload } from "@/lib/files";

const BORDERS: [Border, string][] = [["none", "No"], ["solid", "Línea"], ["dashed", "Disc."], ["glow", "Brillo"]];
const ANIM_HELP: Record<Anim, string> = { edenia: "Horizonte y partículas", aurora: "Cintas de luz suaves", warp: "Estrellas a toda velocidad", bubbles: "Burbujas que flotan" };

function Mini({ t }: { t: Theme }) {
  const bg = t.bg.mode === "gradient" ? `linear-gradient(${t.bg.ang}deg, ${t.bg.c1}, ${t.bg.c2})` : `radial-gradient(120% 90% at 50% 100%, ${t.bg.c2}55, transparent 60%), ${t.bg.c1}`;
  return (
    <span className="pmini" style={{ background: bg, color: t.txt, fontFamily: ff(t.font) }}>
      <i style={{ background: t.card, borderRadius: Math.min(t.rad, 10) }} />
      <i style={{ background: t.acc }} /><i style={{ background: t.acc2 }} />
    </span>
  );
}

export default function AppearanceModal({ theme, onChange, onClose }: { theme: Theme; onChange: (t: Theme) => void; onClose: () => void }) {
  const t = theme, bg = t.bg;
  const set = (p: Partial<Theme>) => onChange({ ...t, ...p });
  const setBg = (p: Partial<Theme["bg"]>) => set({ bg: { ...bg, ...p } });
  const strip = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const scroll = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * 0.8, behavior: "smooth" });

  async function pick(f?: File) {
    if (!f) return;
    setBusy(true); setErr("");
    try { setBg({ mode: "image", image: await upload("background", await compressImage(f, 2560, 5_000_000)) }); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const current = Object.entries(PRESETS).find(([, p]) => p.font === t.font && p.acc === t.acc && p.bg.c1 === bg.c1)?.[0];

  return (
    <Modal title="Apariencia" onClose={onClose} size="lg" cls="look" foot={<button className="btn" onClick={onClose}>Listo</button>}>
      <section className="look-sec">
        <div className="look-h"><h3>Temas</h3>
          <div className="arrows">
            <button className="icon-btn" aria-label="Temas anteriores" onClick={() => scroll(-1)}><Icon n="back" s={16} /></button>
            <button className="icon-btn flip" aria-label="Más temas" onClick={() => scroll(1)}><Icon n="back" s={16} /></button>
          </div>
        </div>
        <div className="presets" ref={strip}>
          {Object.entries(PRESETS).map(([name, p]) => (
            <button key={name} className={"preset" + (current === name ? " on" : "")} aria-pressed={current === name}
              onClick={() => onChange({ ...p, side: { ...p.side, font: t.side.font } })}>
              <Mini t={p} /><span style={{ fontFamily: ff(p.font) }}>{name}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="look-cols">
        <section className="look-sec">
          <h3>Fondo</h3>
          <Seg label="Tipo de fondo" value={bg.mode} options={[["animated", "Animado"], ["gradient", "Degradado"], ["image", "Archivo"]]}
            onChange={(mode) => setBg({ mode })} />
          {bg.mode === "animated" && <>
            <div className="anims" role="radiogroup" aria-label="Animación">
              {(Object.keys(ANIMS) as Anim[]).map((a) => (
                <button key={a} role="radio" aria-checked={bg.anim === a} className={"anim" + (bg.anim === a ? " on" : "")} onClick={() => setBg({ anim: a })}>
                  <span className={"anim-sw sw-" + a} style={{ ["--a" as string]: bg.c2, ["--b" as string]: bg.c3, background: bg.c1 }} />
                  <b>{ANIMS[a]}</b><small>{ANIM_HELP[a]}</small>
                </button>
              ))}
            </div>
            <div className="clist">
              <ColorRow label="Fondo" value={bg.c1} onChange={(c1) => setBg({ c1 })} />
              <ColorRow label="Luz principal" value={bg.c2} onChange={(c2) => setBg({ c2 })} />
              <ColorRow label="Luz secundaria" value={bg.c3} onChange={(c3) => setBg({ c3 })} />
            </div>
          </>}
          {bg.mode === "gradient" && (
            <div className="clist">
              <ColorRow label="Color 1" value={bg.c1} onChange={(c1) => setBg({ c1 })} />
              <ColorRow label="Color 2" value={bg.c2} onChange={(c2) => setBg({ c2 })} />
              <RangeRow label="Ángulo" value={bg.ang} min={0} max={360} unit="°" onChange={(ang) => setBg({ ang })} />
            </div>
          )}
          {bg.mode === "image" && <div className="bg-file">
            {bg.image && <img src={bg.image} alt="" />}
            <label className={"ghost sm" + (busy ? " busy" : "")}>
              <Icon n="upload" s={15} />{busy ? "Subiendo…" : bg.image ? "Cambiar imagen" : "Subir imagen de fondo"}
              <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            {bg.image && <div className="clist"><RangeRow label="Opacidad" value={bg.opacity} min={10} max={100} unit="%" onChange={(opacity) => setBg({ opacity })} /></div>}
            <p className="hint">Solo imágenes fijas (JPG, PNG o WEBP). Se ajusta para cubrir la pantalla.{!bg.image && " Mientras no subas una, se muestra el fondo animado."}</p>
            {err && <p className="err" role="alert">{err}</p>}
          </div>}
        </section>

        <section className="look-sec">
          <h3>Colores</h3>
          <div className="clist">
            <ColorRow label="Texto" value={t.txt} onChange={(txt) => set({ txt })} />
            <ColorRow label="Acento" value={t.acc} onChange={(acc) => set({ acc })} />
            <ColorRow label="Acento secundario" value={t.acc2} onChange={(acc2) => set({ acc2 })} />
            <ColorRow label="Tarjetas" value={t.card} onChange={(card) => set({ card })} />
          </div>
          <h3>Texto y forma</h3>
          <div className="clist">
            <SelectRow label="Fuente" value={t.font} options={FONTS.map((f) => [f, f] as [string, string])} onChange={(font) => set({ font })} />
            <RangeRow label="Esquinas de tarjetas" value={t.rad} min={0} max={32} unit="px" onChange={(rad) => set({ rad })} />
            <Row label="Borde de tarjetas"><Seg label="Borde de tarjetas" value={t.border} options={BORDERS} onChange={(border) => set({ border })} /></Row>
          </div>
          <p className="font-sample" style={{ fontFamily: ff(t.font) }}>Así se ve tu portafolio · 0123</p>
        </section>
      </div>
    </Modal>
  );
}
