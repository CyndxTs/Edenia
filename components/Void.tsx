import type { CSSProperties } from "react";
// Fondo: un vacío infinito con piso y techo en perspectiva que avanzan hacia ti, un horizonte
// luminoso, aurora y partículas que suben. Solo transform y opacity: se anima en la GPU.
const MOTES = Array.from({ length: 16 }, (_, i) => ({ x: (i * 37) % 100, d: (i * 1.7) % 14, s: 10 + ((i * 7) % 9), z: 1 + (i % 3) }));
export default function Void() {
  return (
    <div className="bg" aria-hidden>
      <div className="v-stars" />
      <div className="v-aurora" />
      <div className="v-plane v-ceil"><i /></div>
      <div className="v-plane v-floor"><i /></div>
      <div className="v-horizon" />
      <div className="v-motes">{MOTES.map((m, i) => <i key={i} style={{ "--x": m.x + "%", "--d": -m.d + "s", "--s": m.s + "s", "--z": m.z } as CSSProperties} />)}</div>
    </div>
  );
}
