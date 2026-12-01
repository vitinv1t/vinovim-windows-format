"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

/**
 * Brilho reativo à voz na borda de baixo de um elemento (ao estilo "VoiceBeam"): um feixe de pontos coloridos que sobe
 * e floresce com o volume e, quando `processando`, se junta num feixe que viaja de ponta a ponta.
 * Sem dependências: desenhado num canvas. `nivel` é um número 0–1 lido a cada quadro (por exemplo, do microfone).
 */
export function VozBrilho({
  nivel,
  ativo,
  processando,
  children,
}: {
  nivel: RefObject<number>;
  ativo: boolean;
  processando: boolean;
  children: ReactNode;
}) {
  const tela = useRef<HTMLCanvasElement>(null);
  const estado = useRef({ ativo, processando });
  estado.current = { ativo, processando };

  useEffect(() => {
    const c = tela.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let L = 0,
      A = 0,
      raf = 0,
      vis = 0, // opacidade geral (sobe e desce suavemente)
      suave = 0, // volume suavizado (ataque rápido, queda lenta)
      feixe = 0; // quanto o brilho já se juntou num feixe
    const medir = () => {
      L = c.clientWidth;
      A = c.clientHeight;
      c.width = Math.round(L * dpr);
      c.height = Math.round(A * dpr);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(c);
    const t0 = performance.now();

    const quadro = (agora: number) => {
      const t = (agora - t0) / 1000;
      const { ativo: a, processando: p } = estado.current;
      const alvo = a || p ? 1 : 0;
      vis += (alvo - vis) * 0.12;
      feixe += ((p ? 1 : 0) - feixe) * 0.08;
      const v = Math.min(1, Math.max(0, nivel.current ?? 0));
      suave += (v - suave) * (v > suave ? 0.45 : 0.08);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, L, A);
      if (vis > 0.01) {
        g.globalCompositeOperation = "lighter";
        const passo = 4;
        const base = A - 8;
        // posição do feixe a viajar, ida e volta suave
        const centro = 0.5 + 0.5 * Math.sin(t * 1.9 - Math.PI / 2);
        for (let x = passo / 2; x < L; x += passo) {
          const u = x / L;
          const borda = Math.pow(Math.sin(Math.PI * u), 0.55);
          // lóbulos que se mexem com o tempo e crescem com o volume
          const lobos = 0.55 + 0.45 * Math.sin(u * 11 + t * 3.1) * Math.sin(u * 5.3 - t * 1.7);
          const voz = (5 + 40 * suave * lobos) * (1 - feixe);
          const bump = Math.exp(-(((u - centro) / 0.1) ** 2));
          const viaja = (6 + 30 * bump) * feixe;
          const h = (reduzir ? 12 : voz + viaja) * borda;
          if (h < 1) continue;
          const matiz = (u * 300 + t * 40) % 360;
          for (let y = 0; y < h; y += passo) {
            const k = 1 - y / h;
            const alfa = vis * k * k * 0.95;
            if (alfa < 0.03) break;
            g.fillStyle = `hsla(${matiz} 95% ${58 + 14 * k}% / ${alfa})`;
            g.beginPath();
            g.arc(x, base - y, 1 + 0.9 * k, 0, 6.2832);
            g.fill();
          }
          // luz suave por baixo dos pontos
          g.fillStyle = `hsla(${matiz} 95% 60% / ${vis * 0.07 * borda})`;
          g.fillRect(x - passo / 2, base - h * 0.55, passo, h * 0.55 + 6);
        }
        g.globalCompositeOperation = "source-over";
      }
      raf = requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [nivel]);

  return (
    <div className="vb">
      {children}
      <canvas ref={tela} className="vb-c" aria-hidden="true" />
    </div>
  );
}
