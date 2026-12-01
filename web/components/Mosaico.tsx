"use client";

import { useEffect, useRef } from "react";

/** Gerador pseudo-aleatório determinístico (para as nuvens serem sempre iguais). */
function lcg(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Puff = { x: number; y: number; r: number };

/** Torre de cúmulo: muitas bolas sobrepostas, mais largas a meio e a afunilar no topo. */
function torre(W: number, H: number): Puff[] {
  const a = lcg(7);
  const out: Puff[] = [];
  for (let i = 0; i < 150; i++) {
    const t = a(); // 0 base, 1 topo
    const larg = Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9)), 0.8);
    const cx = W * (0.74 + 0.04 * Math.sin(t * 4.2) - 0.05 * t);
    const x = cx + (a() - 0.5) * W * 0.34 * larg;
    const y = H * (0.74 - t * 0.7) + (a() - 0.5) * H * 0.05;
    const r = H * (0.06 + 0.11 * larg * (0.5 + a() * 0.7));
    out.push({ x, y, r });
  }
  return out.sort((p, q) => p.y - q.y);
}

function desenharNuvem(c: CanvasRenderingContext2D, puffs: Puff[], luz: boolean) {
  for (const p of puffs) {
    const ox = luz ? -p.r * 0.12 : p.r * 0.1;
    const oy = luz ? -p.r * 0.14 : p.r * 0.12;
    const g = c.createRadialGradient(p.x + ox, p.y + oy, p.r * 0.1, p.x + ox, p.y + oy, p.r);
    if (luz) {
      g.addColorStop(0, "rgba(255,252,244,0.95)");
      g.addColorStop(0.55, "rgba(247,240,232,0.8)");
      g.addColorStop(1, "rgba(235,236,248,0)");
    } else {
      g.addColorStop(0, "rgba(110,128,196,0.55)");
      g.addColorStop(0.6, "rgba(120,140,205,0.3)");
      g.addColorStop(1, "rgba(120,140,205,0)");
    }
    c.fillStyle = g;
    c.beginPath();
    c.arc(p.x + ox, p.y + oy, p.r, 0, Math.PI * 2);
    c.fill();
  }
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
    let fundo!: HTMLCanvasElement, mar!: HTMLCanvasElement, quadroC!: HTMLCanvasElement, pix!: HTMLCanvasElement;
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

      // céu + nuvens
      fundo = criar(W, H);
      const c = fundo.getContext("2d")!;
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#0b3fd0");
      sky.addColorStop(0.55, "#2f7cf0");
      sky.addColorStop(0.85, "#8cc2ff");
      sky.addColorStop(1, "#cfe6ff");
      c.fillStyle = sky;
      c.fillRect(0, 0, W, H);
      const puffs = torre(W, H);
      desenharNuvem(c, puffs, false);
      desenharNuvem(c, puffs, true);
      // pequenas nuvens soltas
      const a = lcg(21);
      for (let i = 0; i < 9; i++) {
        const x = a() * W * 0.55,
          y = H * (0.08 + a() * 0.4),
          rr = H * (0.03 + a() * 0.05);
        desenharNuvem(c, [{ x, y, r: rr }, { x: x + rr * 0.9, y: y + rr * 0.1, r: rr * 0.8 }], true);
      }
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

      // mar de nuvens (largura dupla, para deslizar em ciclo)
      mar = criar(W * 2, Math.round(H * 0.4));
      const m = mar.getContext("2d")!;
      const b = lcg(99);
      const ps: Puff[] = [];
      for (let i = 0; i < 90; i++) ps.push({ x: b() * W * 2, y: mar.height * (0.35 + b() * 0.6), r: H * (0.07 + b() * 0.09) });
      ps.sort((p, q) => p.y - q.y);
      desenharNuvem(m, ps, false);
      desenharNuvem(m, ps, true);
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
      // mar de nuvens por cima do comboio e dos pilares, a deslizar
      const off = (t * W * 0.012) % W;
      const my = H - mar.height;
      c.drawImage(mar, -off, my);
      c.drawImage(mar, W * 2 - off, my);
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
