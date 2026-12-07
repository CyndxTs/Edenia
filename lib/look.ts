import type { CSSProperties } from "react";
import { fillCss, type Fill, type Side, type Theme } from "./theme";
import type { CardStyle, Section } from "@/services/types";

const a = (hex: string, op: number) => hex + Math.round(Math.max(0, Math.min(100, op)) * 2.55).toString(16).padStart(2, "0");

// Tarjeta de proyecto: fondo sólido, degradado o imagen; borde sólido, punteado, brillo o ninguno (con color o degradado).
export function cardLook(c: CardStyle | undefined, t: Theme, accent: string): CSSProperties {
  if (!c) {
    const b = t.border;
    return { "--c": accent, background: t.card, border: b === "none" ? "0" : `1px ${b === "dashed" ? "dashed" : "solid"} color-mix(in srgb, ${accent} 45%, transparent)`,
      boxShadow: b === "glow" ? `0 0 26px -4px color-mix(in srgb, ${accent} 55%, transparent)` : undefined } as CSSProperties;
  }
  const bg = c.fill === "image" && c.image ? `center / cover no-repeat url("${c.image}")` : c.fill === "gradient" ? `linear-gradient(${c.ang}deg, ${c.c1}, ${c.c2})` : c.c1;
  const st: CSSProperties = { "--c": accent } as CSSProperties;
  if (c.border === "none") return { ...st, background: bg, border: "0" };
  if (c.bfill === "gradient" && c.border !== "dashed") {
    const layer = c.fill === "image" && c.image ? `url("${c.image}") center / cover no-repeat` : c.fill === "gradient" ? `linear-gradient(${c.ang}deg, ${c.c1}, ${c.c2})` : `linear-gradient(${c.c1}, ${c.c1})`;
    Object.assign(st, { border: "1.5px solid transparent", background: `${layer} padding-box, linear-gradient(135deg, ${c.b1}, ${c.b2}) border-box` });
  } else Object.assign(st, { background: bg, border: `1.5px ${c.border === "dashed" ? "dashed" : "solid"} ${c.b1}` });
  if (c.border === "glow") st.boxShadow = `0 0 28px -4px ${c.b1}`;
  return st;
}

// Panel izquierdo: relleno con opacidad propia (el texto no se transparenta), redondeo y borde.
export function sideLook(s: Side): CSSProperties {
  const f = s.fill, bg = f.kind === "gradient" ? `linear-gradient(${f.ang}deg, ${a(f.c1, s.opacity)}, ${a(f.c2, s.opacity)})` : a(f.c1, s.opacity);
  return {
    background: bg, borderRadius: s.rad, border: s.border === "none" ? "0" : `1px ${s.border === "dashed" ? "dashed" : "solid"} ${s.bcolor}`,
    boxShadow: s.border === "glow" ? `0 0 34px -6px ${s.bcolor}` : undefined, backdropFilter: s.opacity < 100 ? "blur(14px)" : undefined,
  };
}

export function titleLook(sec: Section): CSSProperties {
  const t = sec.title;
  if (!t) return {};
  return t.kind === "gradient"
    ? { backgroundImage: fillCss(t as Fill), WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
    : { color: t.c1 };
}
