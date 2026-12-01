"use client";

import { useEffect, useRef } from "react";

const PALE = [
  [223, 227, 255],
  [190, 198, 255],
  [160, 170, 255],
  [128, 140, 252],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Fundo em mosaico de pixéis: azul cobalto, uma esfera de luz que respira e blocos pálidos a cintilar nas margens
 * (o efeito de dissolução em pixéis do vídeo). Desenhado em baixa resolução e ampliado sem suavização.
 */
export function Mosaico({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const baixo = document.createElement("canvas");
    const bctx = baixo.getContext("2d");
    if (!bctx) return;
    let w = 0,
      h = 0,
      cols = 0,
      lins = 0,
      raf = 0,
      visivel = true;
    const rato = { x: 0.72, y: 0.46, alvoX: 0.72, alvoY: 0.46 };

    const medir = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(r.width * dpr));
      h = Math.max(1, Math.round(r.height * dpr));
      cv.width = w;
      cv.height = h;
      const celula = Math.max(10, Math.round(r.width / 70));
      cols = Math.ceil(r.width / celula);
      lins = Math.ceil(r.height / celula);
      baixo.width = cols;
      baixo.height = lins;
    };

    const desenhar = (t: number) => {
      const img = bctx.createImageData(cols, lins);
      const d = img.data;
      const passo = Math.floor(t * 2.2);
      const cx = rato.x * cols;
      const cy = rato.y * lins;
      const R = Math.min(cols, lins * 1.6) * (0.26 + 0.018 * Math.sin(t * 1.3));
      for (let y = 0; y < lins; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          // azul cobalto com gradiente suave
          const g = (x / cols) * 0.5 + (y / lins) * 0.5;
          let r = mix(20, 58, g);
          let gr = mix(28, 66, g);
          let b = mix(190, 246, g);
          // esfera de luz
          const dx = (x - cx) / 1.0;
          const dy = (y - cy) * 1.25;
          const dist = Math.sqrt(dx * dx + dy * dy) / R;
          const luz = Math.exp(-dist * dist * 1.6);
          const nucleo = Math.exp(-dist * dist * 9);
          r = mix(r, 205, luz * 0.75);
          gr = mix(gr, 225, luz * 0.75);
          b = mix(b, 255, luz * 0.55);
          r = mix(r, 255, nucleo);
          gr = mix(gr, 255, nucleo);
          b = mix(b, 255, nucleo);
          // margens a dissolver em blocos pálidos
          const borda = Math.min(x, y, cols - 1 - x, lins - 1 - y);
          const p = Math.max(0, 1 - borda / 7);
          if (p > 0) {
            const n = hash(x, y, passo);
            if (n < Math.pow(p, 1.4) * 0.95) {
              const c = PALE[Math.min(PALE.length - 1, Math.floor((1 - p) * PALE.length + hash(y, x, 3) * 1.4))];
              const k = 0.82 + 0.18 * hash(x, y, 9);
              r = c[0] * k;
              gr = c[1] * k;
              b = c[2] * k;
            }
          }
          d[i] = r;
          d[i + 1] = gr;
          d[i + 2] = b;
          d[i + 3] = 255;
        }
      }
      bctx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(baixo, 0, 0, w, h);
    };

    const t0 = performance.now();
    const quadro = () => {
      raf = 0;
      rato.x += (rato.alvoX - rato.x) * 0.05;
      rato.y += (rato.alvoY - rato.y) * 0.05;
      desenhar((performance.now() - t0) / 1000);
      if (!reduzido && visivel) raf = requestAnimationFrame(quadro);
    };
    const arrancar = () => {
      if (!raf) raf = requestAnimationFrame(quadro);
    };

    medir();
    desenhar(0);
    const ro = new ResizeObserver(() => {
      medir();
      desenhar((performance.now() - t0) / 1000);
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !reduzido) arrancar();
    });
    io.observe(cv);
    const mover = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      rato.alvoX = 0.35 + 0.5 * ((e.clientX - r.left) / r.width);
      rato.alvoY = 0.3 + 0.35 * ((e.clientY - r.top) / r.height);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    if (!reduzido) arrancar();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", mover);
    };
  }, []);

  return <canvas ref={ref} className={`ed-mosaico ${className}`} aria-hidden="true" />;
}
