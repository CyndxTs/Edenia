import type { CSSProperties } from "react";

export type Border = "none" | "solid" | "dashed" | "glow";
export type Fill = { kind: "solid" | "gradient"; c1: string; c2: string; ang: number };
export type BgMode = "animated" | "gradient" | "image";
export type Anim = "edenia" | "aurora" | "warp" | "bubbles";
export type Bg = { mode: BgMode; anim: Anim; c1: string; c2: string; c3: string; ang: number; image?: string; opacity: number };
export type Side = { font?: string; opacity: number; rad: number; border: Border; bcolor: string; fill: Fill };
export type Theme = { font: string; txt: string; acc: string; acc2: string; card: string; rad: number; border: Border; bg: Bg; side: Side };

export const ANIMS: Record<Anim, string> = { edenia: "Edenia", aurora: "Aurora", warp: "Hiperespacio", bubbles: "Burbujas" };
export const FONTS = [
  "Geist", "Bricolage Grotesque", "Space Grotesk", "Sora", "Syne", "Unbounded", "Fraunces", "Playfair Display", "Zilla Slab", "BioRhyme",
  "JetBrains Mono", "Orbitron", "Audiowide", "MuseoModerno", "Comfortaa", "Righteous", "Bungee", "Bangers", "Chicle", "Cherry Bomb One",
  "Pixelify Sans", "Press Start 2P", "Pacifico", "Caveat",
] as const;

const side = (fill: Fill, bcolor: string): Side => ({ opacity: 72, rad: 24, border: "solid", bcolor, fill });
const sf = (c1: string, c2 = c1, ang = 160): Fill => ({ kind: c1 === c2 ? "solid" : "gradient", c1, c2, ang });
const P = (font: string, txt: string, acc: string, acc2: string, card: string, rad: number, border: Border, bg: Bg, s: Side): Theme =>
  ({ font, txt, acc, acc2, card, rad, border, bg, side: s });
const A = (anim: Anim, c1: string, c2: string, c3: string): Bg => ({ mode: "animated", anim, c1, c2, c3, ang: 160, opacity: 100 });
const G = (c1: string, c2: string, ang = 160): Bg => ({ mode: "gradient", anim: "edenia", c1, c2, c3: c2, ang, opacity: 100 });

export const PRESETS: Record<string, Theme> = {
  Edenia: P("Geist", "#e8ebff", "#6d4dff", "#38bdf8", "#0d1534", 16, "solid", A("edenia", "#140c33", "#a78bfa", "#38bdf8"), side(sf("#0d1534"), "#2a3470")),
  Aurora: P("Sora", "#e9fff6", "#10b981", "#a78bfa", "#0f2a33", 20, "solid", A("aurora", "#061a22", "#34d399", "#a78bfa"), side(sf("#0f2a33", "#123a46"), "#1f5a66")),
  Hiperespacio: P("Orbitron", "#e6f6ff", "#22d3ee", "#f472b6", "#0a1022", 10, "glow", A("warp", "#02030a", "#67e8f9", "#f0abfc"), side(sf("#0a1022"), "#22d3ee")),
  Sakura: P("Comfortaa", "#fff1f6", "#f472b6", "#fb923c", "#2a1526", 22, "solid", A("bubbles", "#1f0d1c", "#f9a8d4", "#fde68a"), side(sf("#2a1526", "#3a1a33"), "#f9a8d4")),
  Blurple: P("Space Grotesk", "#f2f3f5", "#5865f2", "#eb459e", "#313338", 12, "solid", G("#1e1f22", "#2b2d31"), side(sf("#2b2d31"), "#3f4147")),
  Neón: P("Unbounded", "#ffffff", "#ff2bd6", "#00f0ff", "#120f24", 18, "glow", A("warp", "#07060f", "#ff2bd6", "#00f0ff"), side(sf("#120f24"), "#ff2bd6")),
  Océano: P("Sora", "#e6f6ff", "#0ea5e9", "#22d3ee", "#0b2033", 18, "solid", A("aurora", "#031322", "#0ea5e9", "#22d3ee"), side(sf("#0b2033", "#0e2d47"), "#1b4d70")),
  Atardecer: P("Syne", "#fff4ea", "#f97316", "#e11d48", "#2a1414", 16, "solid", G("#2a0f1f", "#4a1d12", 200), side(sf("#2a1414", "#3a1a14"), "#7c2d12")),
  Bosque: P("Fraunces", "#ecfdf3", "#22c55e", "#a3e635", "#0f2418", 14, "solid", G("#05130b", "#123321", 170), side(sf("#0f2418"), "#1f4d33")),
  Caramelo: P("Chicle", "#fff7fb", "#ec4899", "#8b5cf6", "#2b1838", 26, "dashed", A("bubbles", "#1b1030", "#c4b5fd", "#f9a8d4"), side(sf("#2b1838", "#3b1f4a"), "#c4b5fd")),
  Pixel: P("Pixelify Sans", "#e0ffe9", "#22c55e", "#facc15", "#07140c", 4, "dashed", A("edenia", "#02140a", "#22c55e", "#facc15"), side(sf("#07140c"), "#22c55e")),
  Papel: P("Zilla Slab", "#2b2118", "#b5532a", "#2f6b8f", "#fffaf0", 6, "dashed", G("#fbf6ea", "#efe5cf", 180), side(sf("#fffaf0"), "#d6c7a8")),
  Terminal: P("JetBrains Mono", "#b9ffd0", "#22c55e", "#0ea5e9", "#03100a", 4, "dashed", G("#000000", "#04140a", 180), side(sf("#03100a"), "#14532d")),
  Lavanda: P("MuseoModerno", "#f5f3ff", "#8b5cf6", "#ec4899", "#1d1535", 20, "solid", A("aurora", "#120b24", "#c4b5fd", "#f0abfc"), side(sf("#1d1535", "#271c48"), "#5b4a99")),
  Retro: P("Press Start 2P", "#fef9c3", "#f43f5e", "#38bdf8", "#1c1030", 0, "solid", A("edenia", "#1c0b2e", "#f43f5e", "#38bdf8"), side(sf("#1c1030"), "#f43f5e")),
  Cómic: P("Bangers", "#fffbeb", "#f59e0b", "#ef4444", "#1f1a12", 12, "solid", G("#17120a", "#2a1f0d", 135), side(sf("#1f1a12"), "#f59e0b")),
};
export const BASE: Theme = PRESETS.Edenia;

// Mezcla profunda con el tema base: cualquier clave ausente toma el valor por defecto.
export function themeOf(t?: Partial<Theme> | null): Theme {
  const x = (t ?? {}) as Partial<Theme>;
  return { ...BASE, ...x, bg: { ...BASE.bg, ...(x.bg ?? {}) }, side: { ...BASE.side, ...(x.side ?? {}), fill: { ...BASE.side.fill, ...(x.side?.fill ?? {}) } } };
}
export const ff = (f?: string) => (f ? `"${f}", var(--font-ui)` : undefined);
export const fillCss = (f: Fill) => (f.kind === "gradient" ? `linear-gradient(${f.ang}deg, ${f.c1}, ${f.c2})` : f.c1);

const lum = (hex: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const isLight = (t: Theme) => lum(t.bg.mode === "animated" ? t.bg.c1 : t.bg.c1) > 0.6;
export function mix(a: string, b: string, w: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v * (1 - w) + y[i] * w).toString(16).padStart(2, "0")).join("");
}

export function themeVars(t: Theme): CSSProperties {
  return {
    "--txt": t.txt, "--acc": t.acc, "--acc2": t.acc2, "--card": t.card, "--rad": t.rad + "px", "--pf-font": ff(t.font),
    "--bg1": t.bg.c1, "--bg2": t.bg.mode === "gradient" ? t.bg.c2 : t.bg.c1,
    "--b1": t.bg.c1, "--b2": t.bg.c2, "--b3": t.bg.c3,
    colorScheme: isLight(t) ? "light" : "dark",
  } as CSSProperties;
}
