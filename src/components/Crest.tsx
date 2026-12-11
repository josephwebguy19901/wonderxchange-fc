/** Simple club crest. Replace with the real logo by adding public/logo.png and using <img>. */
export function Crest({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 46" aria-label="Wonderxchange FC crest">
      <path d="M20 2 L37 8 V22 C37 33 29 40 20 44 C11 40 3 33 3 22 V8 Z" fill="#7a1e2c" stroke="#d4a72c" strokeWidth="2.5" />
      <g fill="#d4a72c">
        <circle cx="13" cy="11" r="1.6" />
        <circle cx="20" cy="9.5" r="1.6" />
        <circle cx="27" cy="11" r="1.6" />
      </g>
      <text x="20" y="30" textAnchor="middle" fontSize="13" fontWeight="800" fill="#d4a72c" fontFamily="system-ui, sans-serif">
        WX
      </text>
    </svg>
  );
}
