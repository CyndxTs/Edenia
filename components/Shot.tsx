"use client";
import { useEffect, useRef, useState } from "react";
import ProjIcon from "./ProjIcon";
import type { Project } from "@/services/types";
// Vista previa con respaldo: si la captura falla, se muestra el icono sobre el color del proyecto.
export default function Shot({ p, src, alt, eager = false }: { p: Project; src: string; alt: string; eager?: boolean }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = ref.current; if (i?.complete && !i.naturalWidth) setBad(true); }, []);
  return src && !bad
    ? <img ref={ref} src={src} alt={alt} loading={eager ? "eager" : "lazy"} onError={() => setBad(true)} />
    : <span className="shot-empty"><ProjIcon p={{ ...p, iconMode: "auto" }} size={48} /></span>;
}
