import type { CSSProperties } from "react";
import type { Bg } from "@/lib/theme";

// Fondos del sitio y de los portafolios. Solo se animan transform y opacity (GPU), salvo la línea
// del horizonte, que es de 2 px. Con "reducir movimiento" todo queda quieto.
const MOTES = Array.from({ length: 18 }, (_, i) => ({ x: (i * 37) % 100, d: (i * 1.7) % 14, s: 11 + ((i * 7) % 9), z: 1 + (i % 3), c: i % 3, dx: ((i * 13) % 9) - 4 }));
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({ x: (i * 29 + 7) % 100, d: (i * 2.3) % 18, s: 14 + ((i * 5) % 10), z: 24 + ((i * 17) % 60), c: i % 2 }));
const STREAKS = Array.from({ length: 36 }, (_, i) => ({ a: (i * 137.5) % 360, d: (i * 0.37) % 3.2, l: 40 + ((i * 11) % 50), c: i % 2 }));

export default function Backdrop({ bg, accent = "#f0abfc", site = false }: { bg: Bg; accent?: string; site?: boolean }) {
  const st = { "--b1": bg.c1, "--b2": bg.c2, "--b3": bg.c3, "--b4": accent } as CSSProperties;
  const cls = "bk" + (site ? " bk-site" : "");
  if (bg.mode === "gradient") return <div className={cls + " bk-grad"} aria-hidden style={{ ...st, background: `linear-gradient(${bg.ang}deg, ${bg.c1}, ${bg.c2})` }} />;
  if (bg.mode === "image" && bg.image) return (
    <div className={cls + " bk-img"} aria-hidden style={st}>
      <img src={bg.image} alt="" style={{ opacity: bg.opacity / 100 }} />
    </div>
  );
  if (bg.anim === "aurora") return (
    <div className={cls + " bk-aurora"} aria-hidden style={st}>
      <i className="au a1" /><i className="au a2" /><i className="au a3" /><div className="v-stars" />
    </div>
  );
  if (bg.anim === "warp") return (
    <div className={cls + " bk-warp"} aria-hidden style={st}>
      <div className="wp-core" />
      {STREAKS.map((w, i) => <i key={i} style={{ "--a": w.a + "deg", "--d": -w.d + "s", "--l": w.l + "px", "--c": w.c ? "var(--b3)" : "var(--b2)" } as CSSProperties} />)}
    </div>
  );
  if (bg.anim === "bubbles") return (
    <div className={cls + " bk-bubbles"} aria-hidden style={st}>
      <div className="v-stars soft" />
      {BUBBLES.map((b, i) => <i key={i} style={{ "--x": b.x + "%", "--d": -b.d + "s", "--s": b.s + "s", "--z": b.z + "px", "--c": b.c ? "var(--b3)" : "var(--b2)" } as CSSProperties} />)}
    </div>
  );
  return (
    <div className={cls + " bk-edenia"} aria-hidden style={st}>
      <div className="v-stars" />
      <div className="v-aurora" />
      <div className="v-plane v-ceil"><i /></div>
      <div className="v-plane v-floor"><i /></div>
      <div className="v-horizon" /><div className="v-horizon glow" />
      <div className="v-motes">{MOTES.map((m, i) => <i key={i} style={{ "--x": m.x + "%", "--d": -m.d + "s", "--s": m.s + "s", "--z": m.z, "--dx": m.dx + "vw", "--c": ["var(--b2)", "var(--b3)", "var(--b4)"][m.c] } as CSSProperties} />)}</div>
    </div>
  );
}
