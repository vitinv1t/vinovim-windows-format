/** A flor do papel de parede do Windows 11, desenhada: duas camadas de pétalas azuis que giram devagar em sentidos opostos. */
const PETALA = "M0 0C95 -40 250 -150 240 -330C232 -440 120 -470 0 -380C-120 -470 -232 -440 -240 -330C-250 -150 -95 -40 0 0Z";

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
        <linearGradient id="ed-p3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#2f7cff" />
        </linearGradient>
      </defs>
      <g className="ed-petalas">
        {petalas.map((r, i) => (
          <path
            key={r}
            transform={`rotate(${r + (i % 2 ? 22 : 0)})`}
            d={PETALA}
            fill={i % 2 ? "url(#ed-p2)" : "url(#ed-p1)"}
            opacity={i % 2 ? 0.8 : 0.92}
          />
        ))}
      </g>
      <g className="ed-petalas2">
        {petalas.map((r) => (
          <path key={r} transform={`rotate(${r + 22}) scale(0.62)`} d={PETALA} fill="url(#ed-p3)" opacity="0.5" />
        ))}
      </g>
    </svg>
  );
}
