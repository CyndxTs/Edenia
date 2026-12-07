"use client";
import { useEffect, useRef, useState } from "react";
import { iconOf } from "@/services/media";
import type { Project } from "@/services/types";
export default function ProjIcon({ p, size = 22 }: { p: Project; size?: number }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = ref.current; if (i?.complete && !i.naturalWidth) setBad(true); }, []);
  if (p.iconMode === "none") return null;
  const src = iconOf(p), st = { width: size, height: size };
  return src && !bad
    ? <img ref={ref} src={src} alt="" className="picon" style={st} onError={() => setBad(true)} />
    : <span className="picon mono" style={{ ...st, background: p.accent, fontSize: size * 0.55 }} aria-hidden>{(p.name[0] ?? "?").toUpperCase()}</span>;
}
