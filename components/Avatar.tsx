export default function Avatar({ name, color, src, size = 96 }: { name: string; color: string; src?: string; size?: number }) {
  const st = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  return src
    ? <img className="avatar" src={src} alt="" style={st} />
    : <span className="avatar" style={{ ...st, background: color }} aria-hidden>{(name.trim()[0] ?? "?").toUpperCase()}</span>;
}
