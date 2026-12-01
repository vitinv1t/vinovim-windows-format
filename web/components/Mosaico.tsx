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
    return Math.max(col * 0.2 + (n - 0.5) * 0.4, farr * 0.8 + (n - 0.5) * 0.5);
  }
  const base = sm(0.62, 1.05, v) * 1.45;
  const n = fbm(x * 2.4 - t * 0.07, v * 5.5 + 40);
  return base + (n - 0.5) * 1.9 - 0.12;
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
      const luz = Math.min(1, Math.max(0, 0.62 - (d1 - d0) * 4.2 + (0.5 - v) * 0.25));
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
      const sw = Math.max(40, Math.round(W / (10 * dpr)));
      const sh = Math.max(24, Math.round(H / (10 * dpr)));
      nuvA = criar(sw, sh);
      nuvB = criar(sw, sh);
      nuvT = -9;
    };

    const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
    };
    const vidro = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, u: number, titulo: boolean) => {
      c.save();
      c.shadowColor = "rgba(5,20,90,0.35)";
      c.shadowBlur = u * 1.2;
      c.shadowOffsetY = u * 0.4;
      const g = c.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, "rgba(255,255,255,0.34)");
      g.addColorStop(1, "rgba(255,255,255,0.14)");
      c.fillStyle = g;
      rr(c, x, y, w, h, u * 0.35);
      c.fill();
      c.restore();
      c.strokeStyle = "rgba(255,255,255,0.55)";
      c.lineWidth = Math.max(1, dpr);
      rr(c, x, y, w, h, u * 0.35);
      c.stroke();
      if (titulo) {
        for (let i = 0; i < 3; i++) {
          c.fillStyle = "rgba(255,255,255,0.8)";
          c.beginPath();
          c.arc(x + u * (0.5 + i * 0.4), y + u * 0.5, u * 0.11, 0, Math.PI * 2);
          c.fill();
        }
      }
    };
    const bolha = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, u: number, azul: boolean) => {
      c.fillStyle = azul ? "#1f6bff" : "rgba(255,255,255,0.92)";
      rr(c, x, y, w, h, u * 0.3);
      c.fill();
      c.fillStyle = azul ? "rgba(255,255,255,0.85)" : "rgba(20,60,160,0.45)";
      rr(c, x + u * 0.3, y + h * 0.3, w * 0.62, h * 0.14, u * 0.07);
      c.fill();
      rr(c, x + u * 0.3, y + h * 0.58, w * 0.4, h * 0.14, u * 0.07);
      c.fill();
    };
    const flor = (c: CanvasRenderingContext2D, cx: number, cy: number, R: number, t: number) => {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 2.2);
      g.addColorStop(0, "rgba(190,225,255,0.55)");
      g.addColorStop(0.45, "rgba(90,160,255,0.18)");
      g.addColorStop(1, "rgba(60,130,255,0)");
      c.fillStyle = g;
      c.fillRect(cx - R * 2.3, cy - R * 2.3, R * 4.6, R * 4.6);
      c.save();
      c.translate(cx, cy);
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate((i * Math.PI) / 4 + t * 0.12);
        const pg = c.createLinearGradient(0, 0, 0, -R);
        pg.addColorStop(0, "rgba(255,255,255,0.75)");
        pg.addColorStop(0.5, "rgba(120,190,255,0.5)");
        pg.addColorStop(1, "rgba(40,110,255,0.05)");
        c.fillStyle = pg;
        c.beginPath();
        c.ellipse(0, -R * 0.52, R * 0.2, R * 0.5, 0, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      c.restore();
    };

    const cena = (c: CanvasRenderingContext2D, t: number) => {
      const u = H * 0.06;
      flor(c, W * 0.8, H * 0.34, H * 0.34, t);
      // janela do assistente (esquerda)
      let y = H * 0.5 + Math.sin(t * 0.8) * u * 0.35;
      let x = W * 0.05;
      vidro(c, x, y, u * 7.2, u * 4.6, u, true);
      bolha(c, x + u * 0.6, y + u * 1.1, u * 4, u * 1.3, u, false);
      bolha(c, x + u * 2.6, y + u * 2.8, u * 4, u * 1.3, u, true);
      // janela de formatar (direita)
      y = H * 0.56 + Math.sin(t * 0.7 + 2) * u * 0.35;
      x = W * 0.66;
      vidro(c, x, y, u * 7.4, u * 4.2, u, true);
      c.fillStyle = "rgba(255,255,255,0.35)";
      rr(c, x + u * 0.6, y + u * 1.2, u * 6.2, u * 0.34, u * 0.17);
      c.fill();
      c.fillStyle = "#ffffff";
      rr(c, x + u * 0.6, y + u * 1.2, u * 6.2 * (0.35 + 0.65 * ((t * 0.12) % 1)), u * 0.34, u * 0.17);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.8)";
      rr(c, x + u * 0.6, y + u * 2.1, u * 4.4, u * 0.22, u * 0.1);
      c.fill();
      rr(c, x + u * 0.6, y + u * 2.7, u * 3.2, u * 0.22, u * 0.1);
      c.fill();
    };

    const compor = (t: number, dt: number) => {
      const c = quadroC.getContext("2d")!;
      c.clearRect(0, 0, W, H);
      c.drawImage(fundo, 0, 0);
      if (t - nuvT > 0.12) {
        pintarNuvens(nuvA, 0, t);
        pintarNuvens(nuvB, 1, t);
        nuvT = t;
      }
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(nuvA, 0, 0, W, H);
      cena(c, t);
      c.drawImage(nuvB, 0, 0, W, H);
    };

    let ultimo = performance.now();
    let ultimoReal = performance.now();
    let t = 0;
    const quadro = (agora: number) => {
      raf = 0;
      const dt = Math.min(0.05, (agora - ultimo) / 1000);
      ultimo = agora;
      t += dt;
      if (visivel && reveloT < 0) reveloT = 0;
      if (reveloT >= 0 && reveloT < 5) reveloT += Math.min(0.25, (agora - ultimoReal) / 1000);
      ultimoReal = agora;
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
