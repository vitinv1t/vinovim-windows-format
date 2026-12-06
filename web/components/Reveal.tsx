"use client";

import { useEffect, useRef } from "react";

/**
 * Entrada controlada pelo scroll (scrub): o progresso --r (0 a 1) acompanha a posição do elemento no ecrã,
 * por isso a animação avança e recua com a roda do rato, nos dois sentidos. `atraso` desfasa elementos vizinhos.
 */
export function Reveal({ children, atraso = 0, className }: { children: React.ReactNode; atraso?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--r", "1");
      return;
    }
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const inicio = vh * (1.0 - atraso * 0.5);
      const fim = vh * (0.6 - atraso * 0.5);
      const p = Math.min(1, Math.max(0, (inicio - r.top) / (inicio - fim)));
      el.style.setProperty("--r", p.toFixed(3));
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [atraso]);
  return (
    <div ref={ref} className={`rv${className ? ` ${className}` : ""}`}>
      {children}
    </div>
  );
}
