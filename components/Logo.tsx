// Edenia: un portal de arcos que se adentra hacia un vacío infinito, con una chispa en el fondo.
export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="logo">
      <defs>
        <linearGradient id="edl-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7c5cff" /><stop offset=".55" stopColor="#4f46e5" /><stop offset="1" stopColor="#22b8f0" /></linearGradient>
        <radialGradient id="edl-glow" cx=".5" cy=".62" r=".5"><stop offset="0" stopColor="#f0abfc" stopOpacity=".95" /><stop offset="1" stopColor="#f0abfc" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#edl-bg)" />
      <circle cx="16" cy="19.5" r="8" fill="url(#edl-glow)" />
      <path d="M7 26.5V14a9 9 0 0 1 18 0v12.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11 26.5V16a5 5 0 0 1 10 0v10.5" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14.4 26.5V18a1.6 1.6 0 0 1 3.2 0v8.5" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M16 9.6l.75 1.65 1.65.75-1.65.75L16 14.4l-.75-1.65-1.65-.75 1.65-.75z" fill="#fff" />
    </svg>
  );
}
