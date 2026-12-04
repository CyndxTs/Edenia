import type { Project, Section, User } from "@/services/types";
export type S = { bg1: string; bg2: string; ang: number; animate: boolean; acc: string; acc2: string; card: string; txt: string; rad: number; border: "solid" | "dashed" | "glow"; font: string };
export type St = { s: S; secs: Section[]; projs: Project[] };
export const PRESETS: Record<string, Partial<S>> = {
  "Mis apps": { bg1: "#060B1A", bg2: "#0e1433", acc: "#4f2ff0", acc2: "#38bdf8", card: "#0d1330", txt: "#e9ecff", font: "Sora", border: "solid" },
  Blurple: { bg1: "#1e1f22", bg2: "#2b2d31", acc: "#5865f2", acc2: "#eb459e", card: "#313338", txt: "#f2f3f5", font: "Space Grotesk", border: "solid" },
  Neón: { bg1: "#0a0a12", bg2: "#1a0f2e", acc: "#00f0ff", acc2: "#ff2bd6", card: "#12121f", txt: "#ffffff", font: "Bungee", border: "glow" },
  Aurora: { bg1: "#0f2027", bg2: "#2c5364", acc: "#6ee7b7", acc2: "#a78bfa", card: "#10242e", txt: "#e8fff6", font: "Sora", border: "solid", animate: true },
  Papel: { bg1: "#fdf6e3", bg2: "#f4e9d0", acc: "#b5532a", acc2: "#3b6e8f", card: "#fffaf0", txt: "#2b2118", font: "Fraunces", border: "dashed" },
  Terminal: { bg1: "#000000", bg2: "#06140a", acc: "#33ff66", acc2: "#00b894", card: "#050d07", txt: "#b6ffc8", font: "JetBrains Mono", border: "dashed" },
};
export const BASE = { ang: 135, animate: false, rad: 14, ...PRESETS["Mis apps"] } as S;
export const FONTS = ["Sora", "Space Grotesk", "Fraunces", "JetBrains Mono", "Bungee", "Orbitron", "Righteous", "Playfair Display"];
export const initial = (u: User): St => ({ s: BASE, secs: u.sections, projs: u.projects });
export function loadState(u: User): St {
  try { const v = JSON.parse(localStorage.getItem("pf:" + u.username) || "null"); if (v?.s && v.secs && v.projs) return v; } catch {}
  return initial(u);
}
export const saveState = (u: User, st: St) => localStorage.setItem("pf:" + u.username, JSON.stringify(st));
export function applyTheme(s: S) {
  const r = document.documentElement.style;
  Object.entries({ "--bg1": s.bg1, "--bg2": s.bg2, "--ang": s.ang + "deg", "--acc": s.acc, "--acc2": s.acc2, "--card": s.card, "--txt": s.txt, "--rad": s.rad + "px", "--font": `"${s.font}"`, "--bs": s.border === "dashed" ? "dashed" : "solid" }).forEach(([k, v]) => r.setProperty(k, v));
  document.body.classList.toggle("anim", !!s.animate);
}
