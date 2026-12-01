"use client";

import { useEffect, useRef } from "react";


const N = 256;
const GRADE = (() => {
  const g = new Float32Array(N * N);
  let x = 123456789;
  for (let i = 0; i < g.length; i++) {
    x = (x * 1664525 + 1013904223) >>> 0;
    g[i] = x / 4294967296;
  }
  return g;
})();
function vn(x: number, y: number) {
  const xi = Math.floor(x),
    yi = Math.floor(y);
  const fx = x - xi,
    fy = y - yi;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy);
  const x0 = xi & 255,
    x1 = (xi + 1) & 255,
    y0 = yi & 255,
    y1 = (yi + 1) & 255;
  const a = GRADE[y0 * N + x0],
    b = GRADE[y0 * N + x1],
    c = GRADE[y1 * N + x0],
    d = GRADE[y1 * N + x1];
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
function fbm(x: number, y: number) {
  return vn(x, y) * 0.5 + vn(x * 2.03 + 7.1, y * 2.03 + 3.3) * 0.27 + vn(x * 4.1 + 1.7, y * 4.1 + 9.2) * 0.14 + vn(x * 8.2 + 5.3, y * 8.2 + 2.1) * 0.09;
}
const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Densidade de nuvem em (u,v) normalizados; asp = largura/altura. camada 0: torre e farrapos; 1: mar de nuvens. */
function densidade(cam: number, u: number, v: number, asp: number, t: number) {
  const x = u * asp;
  if (cam === 0) {
    const cx = 0.7 * asp;
    const g = Math.exp(-Math.pow((x - cx - 0.1 * (0.8 - v)) / (0.2 + 0.22 * Math.sin(Math.PI * Math.min(1, Math.max(0, (0.85 - v) / 0.85)))), 2));
    const col = g * sm(0.74, 0.12, v);
    const n = fbm(x * 2.6 + t * 0.05, v * 2.6 - t * 0.012);
    const farr = sm(0.55, 0.9, fbm(x * 1.4 - t * 0.03 + 20, v * 3.2 + 4)) * sm(0.5, 0.2, v) * 0.9;
    return Math.max(col * 1.5 + (n - 0.5) * 1.1, farr * 0.8 + (n - 0.5) * 0.5);
  }
  const base = sm(0.7, 1.0, v) * 1.7 + sm(0.83, 0.97, v) * 0.4;
  const n = fbm(x * 3.2 - t * 0.07, v * 4.2 + 40);
  return base + (n - 0.5) * 1.15 - 0.15;
}

/** Pinta uma camada de nuvens com sombra e luz suaves num canvas pequeno. */
function pintarNuvens(dst: HTMLCanvasElement, cam: number, t: number) {
  const c = dst.getContext("2d")!;
  const w = dst.width,
    h = dst.height,
    asp = w / h;
  const img = c.createImageData(w, h);
  const d = img.data;
  for (let j = 0; j < h; j++) {
    const v = j / h;
    for (let i = 0; i < w; i++) {
      const u = i / w;
      const d0 = densidade(cam, u, v, asp, t);
      const a = sm(0.32, 0.62, d0);
      const k = (j * w + i) * 4;
      if (a <= 0.003) {
        d[k + 3] = 0;
        continue;
      }
      const d1 = densidade(cam, u - 0.018 / asp, v - 0.03, asp, t);
      const luz = Math.min(1, Math.max(0, 0.62 - (d1 - d0) * 2.6 + (0.5 - v) * 0.25));
      d[k] = mix(118, 255, luz);
      d[k + 1] = mix(142, 250, luz);
      d[k + 2] = mix(214, 238, luz);
      d[k + 3] = a * 255;
    }
  }
  c.putImageData(img, 0, 0);
}

function criar(w: number, h: number) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return cv;
}

/**
 * Cena do céu: céu azul Windows, uma grande torre de nuvens, um viaduto e um mar de nuvens a deslizar. Um comboio
 * com carruagens em forma de janela do app atravessa o viaduto sem parar. A entrada revela a cena em pixéis.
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
      raf = 0,
      visivel = false,
      reveloT = reduzido ? 99 : -1;
    let fundo!: HTMLCanvasElement, nuvA!: HTMLCanvasElement, nuvB!: HTMLCanvasElement, quadroC!: HTMLCanvasElement, pix!: HTMLCanvasElement;
    let nuvT = -9;
    const fumos: { x: number; y: number; t: number }[] = [];

    const montar = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width * dpr));
      H = Math.max(2, Math.round(r.height * dpr));
      cv.width = W;
      cv.height = H;
      quadroC = criar(W, H);
      pix = criar(W, H);

      // céu
      fundo = criar(W, H);
      const c = fundo.getContext("2d")!;
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0a38c8");
      sky.addColorStop(0.55, "#2a74ee");
      sky.addColorStop(1, "#5aa6f8");
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      const sw = Math.max(40, Math.round(W / (6 * dpr)));
      const sh = Math.max(24, Math.round(H / (6 * dpr)));
      nuvA = criar(sw, sh);
      nuvB = criar(sw, sh);
      nuvT = -9;
      // viaduto
      const deck = H * 0.74;
      c.fillStyle = "#0a1450";
      c.fillRect(0, deck, W, H * 0.022);
      c.fillStyle = "#6f8cff";
      c.fillRect(0, deck, W, Math.max(1, dpr));
      const pil = W / 22;
      for (let x = pil * 0.4; x < W; x += pil) {
        const g = c.createLinearGradient(0, deck, 0, H);
        g.addColorStop(0, "#0d1b66");
        g.addColorStop(1, "rgba(13,27,102,0)");
        c.fillStyle = g;
        c.fillRect(x, deck + H * 0.022, pil * 0.18, H * 0.3);
      }

    };

    const roda = (c: CanvasRenderingContext2D, x: number, y: number, r: number, ang: number) => {
      c.fillStyle = "#0a1450";
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = "#9fb4ff";
      c.lineWidth = Math.max(1, r * 0.12);
      c.beginPath();
      c.moveTo(x + Math.cos(ang) * r * 0.8, y + Math.sin(ang) * r * 0.8);
      c.lineTo(x - Math.cos(ang) * r * 0.8, y - Math.sin(ang) * r * 0.8);
      c.stroke();
    };

    const comboio = (c: CanvasRenderingContext2D, x0: number, deck: number, u: number, t: number) => {
      const ang = t * 6;
      // carruagens
      const carr = (x: number) => {
        c.fillStyle = "#f4f1ea";
        c.fillRect(x, deck - u * 1.05, u * 1.9, u * 0.82);
        c.fillStyle = "#0a1450";
        c.fillRect(x - u * 0.02, deck - u * 1.1, u * 1.94, u * 0.1);
        for (let i = 0; i < 3; i++) {
          const g = c.createLinearGradient(0, deck - u * 0.95, 0, deck - u * 0.5);
          g.addColorStop(0, "#5fb0ff");
          g.addColorStop(1, "#1456d8");
          c.fillStyle = g;
          c.fillRect(x + u * (0.14 + i * 0.6), deck - u * 0.9, u * 0.46, u * 0.4);
          c.fillStyle = "rgba(255,255,255,0.85)";
          c.fillRect(x + u * (0.14 + i * 0.6), deck - u * 0.9, u * 0.46, u * 0.04);
        }
        c.fillStyle = "#1456d8";
        c.fillRect(x, deck - u * 0.3, u * 1.9, u * 0.06);
        roda(c, x + u * 0.4, deck - u * 0.12, u * 0.14, ang);
        roda(c, x + u * 1.5, deck - u * 0.12, u * 0.14, ang);
      };
      carr(x0);
      c.fillStyle = "#0a1450";
      c.fillRect(x0 + u * 1.9, deck - u * 0.2, u * 0.12, u * 0.05);
      carr(x0 + u * 2.02);
      c.fillRect(x0 + u * 3.92, deck - u * 0.2, u * 0.12, u * 0.05);
      // locomotiva
      const L = x0 + u * 4.04;
      c.fillStyle = "#0a1450";
      c.beginPath();
      c.roundRect(L, deck - u * 0.95, u * 1.5, u * 0.6, u * 0.1);
      c.fill();
      c.fillStyle = "#1c6cf0";
      c.fillRect(L + u * 0.1, deck - u * 0.62, u * 1.3, u * 0.08);
      c.fillStyle = "#f4f1ea"; // cabine
      c.fillRect(L, deck - u * 1.2, u * 0.55, u * 0.85);
      c.fillStyle = "#0a1450";
      c.fillRect(L - u * 0.03, deck - u * 1.26, u * 0.61, u * 0.08);
      c.fillStyle = "#5fb0ff";
      c.fillRect(L + u * 0.1, deck - u * 1.05, u * 0.3, u * 0.3);
      c.fillStyle = "#0a1450"; // chaminé e cúpula
      c.fillRect(L + u * 1.2, deck - u * 1.2, u * 0.16, u * 0.3);
      c.fillRect(L + u * 1.16, deck - u * 1.26, u * 0.24, u * 0.08);
      c.beginPath();
      c.arc(L + u * 0.85, deck - u * 0.95, u * 0.16, Math.PI, 0);
      c.fill();
      roda(c, L + u * 0.35, deck - u * 0.2, u * 0.2, ang);
      roda(c, L + u * 0.85, deck - u * 0.2, u * 0.2, ang);
      roda(c, L + u * 1.35, deck - u * 0.14, u * 0.14, ang);
      // fumo
      if (Math.random() < 0.18) fumos.push({ x: L + u * 1.28, y: deck - u * 1.28, t: 0 });
    };

    const compor = (t: number, dt: number) => {
      const c = quadroC.getContext("2d")!;
      c.clearRect(0, 0, W, H);
      c.drawImage(fundo, 0, 0);
      if (t - nuvT > 0.07) {
        pintarNuvens(nuvA, 0, t);
        pintarNuvens(nuvB, 1, t);
        nuvT = t;
      }
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(nuvA, 0, 0, W, H);
      const deck = H * 0.74;
      const u = H * 0.105;
      const larg = u * 5.7;
      const v = W * 0.085; // velocidade em px/s
      const x0 = (((t * v) % (W + larg * 2)) - larg * 1.1);
      comboio(c, x0, deck, u, t);
      for (const f of fumos) {
        f.t += dt;
        f.x -= dt * u * 0.5;
        f.y -= dt * u * 0.8;
        const a = Math.max(0, 1 - f.t / 2.2);
        c.fillStyle = `rgba(250,248,244,${a * 0.75})`;
        c.beginPath();
        c.arc(f.x, f.y, u * (0.1 + f.t * 0.12), 0, Math.PI * 2);
        c.fill();
      }
      while (fumos.length && fumos[0].t > 2.2) fumos.shift();
      c.drawImage(nuvB, 0, 0, W, H);
    };

    let ultimo = performance.now();
    let t = 0;
    const quadro = (agora: number) => {
      raf = 0;
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      t += dt;
      if (visivel && reveloT < 0) reveloT = 0;
      if (reveloT >= 0 && reveloT < 5) reveloT += dt;
      compor(t, dt);
      // entrada: revelação em pixéis
      const passos = [0.018, 0.03, 0.05, 0.085, 0.14, 0.24, 0.42, 0.7, 1];
      const k = reveloT < 0 ? 0 : Math.min(passos.length - 1, Math.floor((reveloT / 1.3) * passos.length));
      const f = passos[k];
      ctx.imageSmoothingEnabled = f >= 1;
      if (f >= 1) {
        ctx.drawImage(quadroC, 0, 0);
      } else {
        const pw = Math.max(2, Math.round(W * f)),
          ph = Math.max(2, Math.round(H * f));
        const pc = pix.getContext("2d")!;
        pc.imageSmoothingEnabled = true;
        pc.clearRect(0, 0, W, H);
        pc.drawImage(quadroC, 0, 0, pw, ph);
        ctx.clearRect(0, 0, W, H);
        ctx.drawImage(pix, 0, 0, pw, ph, 0, 0, W, H);
      }
      if (!reduzido && visivel) raf = requestAnimationFrame(quadro);
    };
    const arrancar = () => {
      if (!raf) {
        ultimo = performance.now();
        raf = requestAnimationFrame(quadro);
      }
    };

    montar();
    compor(0, 0);
    ctx.drawImage(quadroC, 0, 0);
    const ro = new ResizeObserver(() => {
      montar();
      compor(t, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(quadroC, 0, 0);
    });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !reduzido) arrancar();
    });
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={`ed-mosaico ${className}`} aria-hidden="true" />;
}
