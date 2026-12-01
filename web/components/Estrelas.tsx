/** Brilhos de quatro pontas espalhados (posições fixas), a cintilar devagar. */
const PONTOS = (() => {
  let s = 12345;
  const a = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 26 }, () => ({
    x: +(a() * 100).toFixed(1),
    y: +(a() * 100).toFixed(1),
    t: +(8 + a() * 20).toFixed(0),
    d: +(a() * 6).toFixed(1),
  }));
})();

export function Estrelas() {
  return (
    <div className="ed-estrelas" aria-hidden="true">
      {PONTOS.map((p, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.t, height: p.t, animationDelay: `${p.d}s` }}>
          <path d="M12 0C12.8 7.5 16.5 11.2 24 12C16.5 12.8 12.8 16.5 12 24C11.2 16.5 7.5 12.8 0 12C7.5 11.2 11.2 7.5 12 0Z" fill="#fff" />
        </svg>
      ))}
    </div>
  );
}
