"use client";

import { useEffect, useRef } from "react";

const PALE = [
  [226, 230, 255],
  [196, 204, 255],
  [166, 177, 255],
  [138, 150, 252],
];

const hash = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + s * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * Entrada ao estilo do vídeo: painel azul cobalto com uma esfera de luz a branco em meio-tom (pontos), linhas de
 * varrimento, e uma orla de blocos pálidos que se dissolve para fora e cintila. Tudo desenhado em canvas.
 */
export function Mosaico({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      dpr = 1,
      M = 64,
      raf = 0,
      visivel = true;
    const rato = { x: 0.5, y: 0.4, ax: 0.5, ay: 0.4 };

    const medir = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width * dpr));
      H = Math.max(1, Math.round(r.height * dpr));
      cv.width = W;
      cv.height = H;
      M = Math.round((r.width < 700 ? 30 : 64) * dpr);
    };

    const desenhar = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const ix = M,
        iy = M,
        iw = W - 2 * M,
        ih = H - 2 * M;
      const cel = Math.round(16 * dpr);
      const passo = Math.floor(t * 2);

      // orla de blocos pálidos, a dissolver para fora
      const cols = Math.ceil(W / cel),
        lins = Math.ceil(H / cel);
      for (let y = 0; y < lins; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * cel,
            py = y * cel;
          const dx = px + cel / 2 < ix ? ix - (px + cel) : px > ix + iw ? px - (ix + iw) : 0;
          const dy = py + cel / 2 < iy ? iy - (py + cel) : py > iy + ih ? py - (iy + ih) : 0;
          if (dx === 0 && dy === 0) continue;
          const d = Math.max(dx, dy) / cel;
          const p = Math.max(0, 1 - d / 4.2);
          if (hash(x, y, passo) < Math.pow(p, 1.3) * 0.95) {
            const c = PALE[Math.min(PALE.length - 1, Math.floor(d * 0.7 + hash(y, x, 5) * 1.6))];
            const k = 0.85 + 0.15 * hash(x, y, 9);
            ctx.fillStyle = `rgb(${c[0] * k},${c[1] * k},${c[2] * k})`;
            ctx.fillRect(px, py, cel, cel);
          }
        }
      }

      // painel cobalto
      const g = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      g.addColorStop(0, "#1b22c4");
      g.addColorStop(1, "#2a32e0");
      ctx.fillStyle = g;
      ctx.fillRect(ix, iy, iw, ih);

      // esfera em meio-tom
      const S = 7 * dpr;
      const ox = ix + iw * (0.5 + (rato.x - 0.5) * 0.18);
      const oy = iy + ih * (0.44 + (rato.y - 0.4) * 0.25) + Math.sin(t * 0.9) * 6 * dpr;
      const R = Math.min(iw * 0.27, ih * 0.5);
      const pulso = 0.5 + 0.5 * Math.sin(t * 1.4);
      ctx.save();
      ctx.beginPath();
      ctx.rect(ix, iy, iw, ih);
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      for (let y = iy + S / 2; y < iy + ih; y += S) {
        const linha = Math.round((y - iy) / S) % 2 ? S / 2 : 0;
        for (let x = ix + S / 2 + linha; x < ix + iw; x += S) {
          const dx = (x - ox) / R,
            dy = (y - oy) / R;
          const d2 = dx * dx + dy * dy;
          let l = Math.exp(-d2 * 0.9) * (0.32 + 0.14 * pulso);
          if (d2 < 1) {
            const nz = Math.sqrt(1 - d2);
            const sombra = Math.max(0, -dx * 0.4 - dy * 0.5 + nz * 0.77);
            l = Math.max(l, 0.2 + 0.8 * sombra) + (1 - nz) * 0.25 * pulso;
          }
          // raios suaves, a lembrar a mão e os reflexos do vídeo
          const ang = Math.atan2(dy, dx);
          l += 0.12 * Math.max(0, Math.sin(ang * 5 + t * 0.6)) * Math.exp(-d2 * 0.35);
          // desvanece para o azul nas margens do painel
          const bx = Math.min(x - ix, ix + iw - x) / (iw * 0.18);
          const by = Math.min(y - iy, iy + ih - y) / (ih * 0.2);
          l *= Math.min(1, bx, by);
          if (l < 0.05) continue;
          const r = Math.min(S * 0.62, S * 0.62 * Math.sqrt(Math.min(1, l)));
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
      // linhas de varrimento
      ctx.fillStyle = "rgba(20,28,190,0.28)";
      for (let y = iy; y < iy + ih; y += 3 * dpr) ctx.fillRect(ix, y, iw, dpr);
      ctx.restore();
    };

    const t0 = performance.now();
    const quadro = () => {
      raf = 0;
      rato.x += (rato.ax - rato.x) * 0.05;
      rato.y += (rato.ay - rato.y) * 0.05;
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
      rato.ax = (e.clientX - r.left) / r.width;
      rato.ay = (e.clientY - r.top) / r.height;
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
