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
      <circle r="260" fill="url(#ed-c)" className="ed-brilho" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className="ed-spin" style={{ animationDelay: `${-i * 0.16}s` }}>
          <circle cx="0" cy="-130" r={13 - i * 1.4} fill="#fff" opacity={1 - i * 0.12} />
        </g>
      ))}
    </svg>
  );
}

