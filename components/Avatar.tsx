export default function Avatar({ name, seed, src, size = 96 }: { name: string; seed: string; src?: string; size?: number }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) % 360; // color estable por usuario
  return src
    ? <img className="avatar" src={src} alt="" style={{ width: size, height: size }} />
    : <div className="avatar" style={{ width: size, height: size, background: `hsl(${h} 55% 38%)`, color: "#fff" }} aria-hidden>{name[0]?.toUpperCase()}</div>;
}
