"use client";
import { useEffect, useState } from "react";
let n = 0;
// Diagramas ```mermaid de los README. La librería se carga solo si el README tiene uno.
export default function Mermaid({ code }: { code: string }) {
  const [svg, setSvg] = useState(""), [err, setErr] = useState(false);
  useEffect(() => {
    let off = false;
    import("mermaid").then(async ({ default: m }) => {
      m.initialize({ startOnLoad: false, theme: "dark", securityLevel: "strict" });
      const r = await m.render("mmd-" + ++n, code);
      if (!off) setSvg(r.svg);
    }).catch(() => !off && setErr(true));
    return () => { off = true; };
  }, [code]);
  if (err) return <pre><code>{code}</code></pre>;
  return svg ? <div className="mermaid" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="mermaid wait">Dibujando diagrama…</div>;
}
