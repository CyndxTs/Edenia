import type { CSSProperties } from "react";

export type Theme = {
  bg1: string; bg2: string; ang: number; animate: boolean; acc: string; acc2: string;
  card: string; txt: string; rad: number; border: "solid" | "dashed" | "glow"; font: string; sideFont?: string;
};
export const FONTS = ["Geist", "Bricolage Grotesque", "Space Grotesk", "Sora", "Syne", "Unbounded", "Fraunces", "Playfair Display", "JetBrains Mono", "Orbitron", "Righteous", "Bungee"] as const;

export const PRESETS: Record<string, Theme> = {
  Noche: { bg1: "#060b1a", bg2: "#0e1433", acc: "#6d4dff", acc2: "#38bdf8", card: "#0d1534", txt: "#e8ebff", font: "Geist", border: "solid", animate: true, ang: 135, rad: 16 },
  Blurple: { bg1: "#1e1f22", bg2: "#2b2d31", acc: "#5865f2", acc2: "#eb459e", card: "#313338", txt: "#f2f3f5", font: "Space Grotesk", border: "solid", animate: false, ang: 160, rad: 12 },
  Neón: { bg1: "#07060f", bg2: "#1a0f2e", acc: "#ff2bd6", acc2: "#00f0ff", card: "#120f24", txt: "#ffffff", font: "Unbounded", border: "glow", animate: true, ang: 135, rad: 18 },
  Aurora: { bg1: "#0b1f26", bg2: "#21485a", acc: "#10b981", acc2: "#a78bfa", card: "#0f2a33", txt: "#e9fff6", font: "Sora", border: "solid", animate: true, ang: 120, rad: 20 },
  Papel: { bg1: "#fbf6ea", bg2: "#efe5cf", acc: "#b5532a", acc2: "#2f6b8f", card: "#fffaf0", txt: "#2b2118", font: "Fraunces", border: "dashed", animate: false, ang: 180, rad: 6 },
  Terminal: { bg1: "#000000", bg2: "#04140a", acc: "#22c55e", acc2: "#0ea5e9", card: "#03100a", txt: "#b9ffd0", font: "JetBrains Mono", border: "dashed", animate: false, ang: 180, rad: 4 },
};
export const BASE: Theme = PRESETS.Noche;
export const themeOf = (t?: Partial<Theme> | null): Theme => ({ ...BASE, ...(t ?? {}) });
export const ff = (f?: string) => (f ? `"${f}", var(--font-ui)` : undefined);

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const isLight = (t: Theme) => lum(t.bg1) > 0.6;

export function themeVars(t: Theme): CSSProperties {
  return {
    "--bg1": t.bg1, "--bg2": t.bg2, "--ang": t.ang + "deg", "--acc": t.acc, "--acc2": t.acc2,
    "--card": t.card, "--txt": t.txt, "--rad": t.rad + "px", "--pf-font": ff(t.font), "--bs": t.border === "dashed" ? "dashed" : "solid",
    colorScheme: isLight(t) ? "light" : "dark",
  } as CSSProperties;
}
