"use client";
import { useState } from "react";
import { iconOf } from "@/services/users.service";
import type { Project } from "@/services/types";
export default function ProjIcon({ p, size = 22 }: { p: Project; size?: number }) {
  const [bad, setBad] = useState(false);
  if (p.iconMode === "none") return null;
  const src = iconOf(p), st = { width: size, height: size };
  return src && !bad
    ? <img src={src} alt="" className="picon" style={st} onError={() => setBad(true)} />
    : <span className="picon mono" style={{ ...st, background: p.accent, fontSize: size * 0.6 }} aria-hidden>{p.name[0]}</span>;
}
