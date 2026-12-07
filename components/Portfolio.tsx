import Backdrop from "./Backdrop";
import Canvas from "./pf/Canvas";
import { themeOf, themeVars } from "@/lib/theme";
import type { Portfolio as Doc } from "@/services/types";

// Vista pública (siempre la versión publicada). Entra con una animación corta sobre el esqueleto de carga.
export default function Portfolio({ data }: { data: Doc }) {
  const t = themeOf(data.theme);
  return (
    <div className="pf pf-reveal" style={themeVars(t)}>
      <Backdrop bg={t.bg} accent={t.acc} />
      <Canvas doc={data} t={t} />
    </div>
  );
}
