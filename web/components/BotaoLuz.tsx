"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Botão preto com luz de cor a correr à volta da borda (ao estilo "Think with AI").
 * Como no desenho original: um anel nítido riscado ao longo do contorno do botão, copiado para quatro camadas com
 * desfoques diferentes que se somam por cima do fundo (as duas largas por baixo do preenchimento preto, as duas
 * nítidas por cima). Aqui a cor do anel vem de uma função (clarão branco que se desfaz em azul, ciano, amarelo,
 * laranja e magenta) em vez de uma imagem "mapa de luz". Uma volta a cada 5 s.
 */
const MARGEM = 56; // espaço à volta do botão para o desfoque largo
const CICLO = 5; // segundos por volta
const PASSOS = 360;
const CAMADAS = [
  { blur: 14, alpha: 0.93, sobe: 3 },
  { blur: 5, alpha: 0.91, sobe: 0 },
  { blur: 1.2, alpha: 0.98, sobe: 0 },
  { blur: 0, alpha: 0.29, sobe: 0 },
] as const;

const PALETA: [number, [number, number, number]][] = [
  [0.07, [59, 130, 246]],
  [0.15, [34, 211, 238]],
  [0.23, [250, 204, 21]],
  [0.31, [251, 146, 60]],
  [0.4, [236, 28, 156]],
];

/** cor do anel no ponto u (0–1, no sentido horário) quando a luz está na fase p */
function cor(u: number, p: number): [number, number, number] {
  let r = 0,
    g = 0,
    b = 0;
  for (const [cab, off] of [
    [0, 1],
    [0.5, 0.45],
  ] as const) {
    let d = u - p - cab;
    d -= Math.floor(d); // distância atrás da cabeça da luz
    // clarão branco junto à cabeça
    const flare = Math.exp(-(((d - 0.01) / 0.025) ** 2)) * 1.25 * off;
    r += 255 * flare;
    g += 250 * flare;
    b += 240 * flare;
    // faíscas coloridas que ficam para trás e vão-se apagando
    const tremor = 0.65 + 0.35 * Math.sin(u * 83 + p * 31 + d * 40);
    for (const [pos, [cr, cg, cb]] of PALETA) {
      const w = Math.exp(-(((d - pos) / 0.04) ** 2)) * tremor * off * (1 - d * 0.9);
      r += cr * w;
      g += cg * w;
      b += cb * w;
    }
  }
  return [Math.min(255, r), Math.min(255, g), Math.min(255, b)];
}

/** ponto a u (0–1) ao longo da linha central de um retângulo arredondado */
function ponto(u: number, x: number, y: number, w: number, h: number, r: number): [number, number] {
  const a = w - 2 * r,
    b = h - 2 * r,
    q = (Math.PI * r) / 2;
  let d = (((u % 1) + 1) % 1) * (2 * a + 2 * b + 4 * q);
  const partes = [a, q, b, q, a, q, b, q];
  for (let k = 0; k < 8; k++) {
    if (d <= partes[k]) {
      if (k === 0) return [x + r + d, y];
      if (k === 2) return [x + w, y + r + d];
      if (k === 4) return [x + w - r - d, y + h];
      if (k === 6) return [x, y + h - r - d];
      const j = (k - 1) / 2;
      const cx = j < 2 ? x + w - r : x + r,
        cy = j === 0 || j === 3 ? y + r : y + h - r,
        ang = -Math.PI / 2 + (j * Math.PI) / 2 + d / r;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    }
    d -= partes[k];
  }
  return [x + r, y];
}

export function BotaoLuz({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  const raiz = useRef<HTMLButtonElement>(null);
  const telas = useRef<(HTMLCanvasElement | null)[]>([]);

  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const ctxs = telas.current.map((c) => c?.getContext("2d") ?? null);
    const nitida = document.createElement("canvas");
    const sg = nitida.getContext("2d");
    if (!sg || ctxs.some((c) => !c)) return;
    let W = 0,
      H = 0,
      raf = 0;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const medir = () => {
      W = el.offsetWidth;
      H = el.offsetHeight;
      const cw = Math.round((W + 2 * MARGEM) * dpr),
        ch = Math.round((H + 2 * MARGEM) * dpr);
      for (const c of [nitida, ...telas.current]) {
        if (c) {
          c.width = cw;
          c.height = ch;
        }
      }
      desenhar(parado ? 0.62 * CICLO : (performance.now() - t0) / 1000);
    };

    const desenhar = (t: number) => {
      const fase = (t / CICLO) % 1;
      const raio = Math.min(18, H / 2);
      sg.setTransform(dpr, 0, 0, dpr, 0, 0);
      sg.clearRect(0, 0, W + 2 * MARGEM, H + 2 * MARGEM);
      sg.lineWidth = 2.6;
      sg.lineCap = "butt";
      const ox = MARGEM + 1,
        oy = MARGEM + 1;
      for (let i = 0; i < PASSOS; i++) {
        const [p, q] = [ponto((i - 0.75) / PASSOS, ox, oy, W - 2, H - 2, raio), ponto((i + 0.75) / PASSOS, ox, oy, W - 2, H - 2, raio)];
        const [r, g, b] = cor((i + 0.5) / PASSOS, fase);
        if (r + g + b < 6) continue;
        sg.strokeStyle = `rgb(${r.toFixed(0)} ${g.toFixed(0)} ${b.toFixed(0)})`;
        sg.beginPath();
        sg.moveTo(p[0], p[1]);
        sg.lineTo(q[0], q[1]);
        sg.stroke();
      }
      for (const g of ctxs) {
        if (!g) continue;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, g.canvas.width, g.canvas.height);
        g.drawImage(nitida, 0, 0);
      }
    };

    telas.current.forEach((c, i) => {
      if (!c) return;
      c.style.filter = CAMADAS[i].blur ? `blur(${CAMADAS[i].blur}px)` : "none";
      c.style.opacity = String(CAMADAS[i].alpha);
      if (CAMADAS[i].sobe) c.style.translate = `0 ${-CAMADAS[i].sobe}px`;
    });

    const t0 = performance.now();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    medir();
    if (!parado) {
      const tick = () => {
        if (!document.hidden) desenhar((performance.now() - t0) / 1000);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const tela = (i: number) => (
    <canvas
      key={i}
      ref={(c) => {
        telas.current[i] = c;
      }}
      className="bl-c"
      aria-hidden="true"
    />
  );

  return (
    <button ref={raiz} type="button" className="bl" onClick={onClick}>
      {tela(0)}
      {tela(1)}
      <span className="bl-f" aria-hidden="true" />
      {tela(2)}
      {tela(3)}
      <svg className="bl-st" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M10 2c.6 4.6 2.4 7.4 8 8-5.6.6-7.4 3.4-8 8-.6-4.6-2.4-7.4-8-8 5.6-.6 7.4-3.4 8-8Z" fill="#cdb9ef" />
        <path d="M19 14c.3 2.2 1.2 3.2 3 3.5-1.8.3-2.7 1.3-3 3.5-.3-2.2-1.2-3.2-3-3.5 1.8-.3 2.7-1.3 3-3.5Z" fill="#a78de2" />
      </svg>
      <span className="bl-t">{children}</span>
    </button>
  );
}
