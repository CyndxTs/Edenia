export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="logo">
      <defs>
        <linearGradient id="edl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d4dff" /><stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#edl)" />
      <path d="M10 9h13M10 16h9M10 23h13" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
