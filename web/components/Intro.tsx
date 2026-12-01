"use client";

import { useEffect, useState } from "react";

/** Cortina escura com um buraco orgânico que cresce e revela o site (só na primeira visita da sessão). */
export function Intro() {
  const [fase, setFase] = useState<"a" | "b" | "fim">("fim");
  useEffect(() => {
    let visto = false;
    try {
      visto = sessionStorage.getItem("vv_intro") === "1";
      sessionStorage.setItem("vv_intro", "1");
    } catch {}
    if (visto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setFase("a");
    const a = requestAnimationFrame(() => requestAnimationFrame(() => setFase("b")));
    const f = setTimeout(() => setFase("fim"), 2300);
    return () => {
      cancelAnimationFrame(a);
      clearTimeout(f);
    };
  }, []);
  if (fase === "fim") return null;
  return (
    <>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <filter id="ed-blob-f" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="140" />
        </filter>
      </svg>
      <div className={`ed-intro ${fase}`} aria-hidden="true">
        <div className="ed-intro-f" />
        <span>Vinovim</span>
      </div>
    </>
  );
}
