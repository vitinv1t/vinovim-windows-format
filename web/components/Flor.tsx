/** A flor do papel de parede do Windows 11, desenhada: pétalas azuis com brilho no centro. */
export function Flor() {
  const petalas = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg className="ed-flor" viewBox="-720 -720 1440 1440" aria-hidden="true">
      <defs>
        <linearGradient id="ed-p1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6ff" />
          <stop offset="0.45" stopColor="#2f8cff" />
          <stop offset="1" stopColor="#0a2a9c" />
        </linearGradient>
        <linearGradient id="ed-p2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset="0.5" stopColor="#1456d8" />
          <stop offset="1" stopColor="#06125f" />
        </linearGradient>
        <radialGradient id="ed-c" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#9fdcff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1e6fff" stopOpacity="0" />
        </radialGradient>
        <mask id="ed-mv" maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96">
          <rect width="96" height="96" fill="#fff" />
          <path d="M29 34L48 66L67 34" fill="none" stroke="#000" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>
      <g className="ed-petalas">
        {petalas.map((r, i) => (
          <g key={r} transform={`rotate(${r + (i % 2 ? 22 : 0)})`}>
            <path
              className="ed-petala"
              style={{ animationDelay: `${-i * 1.1}s` }}
              d="M0 0C95 -40 250 -150 240 -330C232 -440 120 -470 0 -380C-120 -470 -232 -440 -240 -330C-250 -150 -95 -40 0 0Z"
              fill={i % 2 ? "url(#ed-p2)" : "url(#ed-p1)"}
              opacity={i % 2 ? 0.8 : 0.92}
            />
          </g>
        ))}
      </g>
      <g className="ed-vivo">
        <path
          transform="translate(-150 -150) scale(3.12)"
          d="M48 5.5Q51 4 54 5.8L82 22Q86 24.3 86 29V67Q86 71.7 82 74L54 90.2Q51 92 48 92Q45 92 42 90.2L14 74Q10 71.7 10 67V29Q10 24.3 14 22L42 5.8Q45 4 48 5.5Z"
          fill="#fff"
          mask="url(#ed-mv)"
        />
      </g>
    </svg>
  );
}

