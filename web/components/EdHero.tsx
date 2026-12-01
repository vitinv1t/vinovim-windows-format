"use client";

import { useEffect, useRef, useState } from "react";
import Ancora from "./Ancora";
import { AppPreview } from "./AppPreview";
import { DownloadButton } from "./DownloadButton";
import { Icon } from "./Icon";
import { useT } from "./Idioma";
import { SECCOES } from "./Indice";
import { useRelease } from "./useRelease";
import type { Release } from "@/lib/release";

/** A flor do papel de parede do Windows 11, desenhada: pétalas azuis com brilho no centro. */
function Flor() {
  const petalas = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg className="ed-flor" viewBox="-500 -500 1000 1000" aria-hidden="true">
      <defs>
        <linearGradient id="ed-p1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6ff" />
          <stop offset="0.45" stopColor="#2f8cff" />
          <stop offset="1" stopColor="#0a2a9c" />
        </linearGradient>
        <linearGradient id="ed-p2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset="0.5" stopColor="#1456d8" />
          <stop offset="1" stopColor="#06125f" />
        </linearGradient>
        <radialGradient id="ed-c" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#9fdcff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#1e6fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g className="ed-petalas">
        {petalas.map((r, i) => (
          <path
            key={r}
            transform={`rotate(${r + (i % 2 ? 22 : 0)})`}
            d="M0 0C95 -40 250 -150 240 -330C232 -440 120 -470 0 -380C-120 -470 -232 -440 -240 -330C-250 -150 -95 -40 0 0Z"
            fill={i % 2 ? "url(#ed-p2)" : "url(#ed-p1)"}
            opacity={i % 2 ? 0.8 : 0.92}
          />
        ))}
      </g>
      <circle r="260" fill="url(#ed-c)" className="ed-brilho" />
    </svg>
  );
}

/**
 * Entrada em ecrã inteiro: uma paisagem "pintada" (céu, nuvens a deslizar, ciprestes e grão de tela), uma caixa com o
 * título e o índice, e a janela da app a flutuar.
 */
export function EdHero({ release: inicial }: { release: Release | null }) {
  const release = useRelease(inicial);
  const t = useT();
  const palco = useRef<HTMLDivElement>(null);
  const [entrou, setEntrou] = useState(false);

  // progresso do scroll dentro do palco (0 a 1) em --ed-k; a entrada é uma classe posta após o 1.º frame
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = requestAnimationFrame(() => setEntrou(true));
    if (reduzido) return () => cancelAnimationFrame(id);
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      el.style.setProperty("--ed-k", k.toFixed(4));
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={palco} className={`ed-palco${entrou ? " entrou" : ""}`}>
    <div id="inicio" className="ed-hero">
      <div className="ed-ceu" aria-hidden="true" />
      <div className="ed-raios" aria-hidden="true" />
      <Flor />

      <div className="ed-flutua">
        <AppPreview />
      </div>

      <div className="ed-caixa">
        <h1>
          Vinovim
          <br />
          Windows
          <br />
          Format
        </h1>
        <div className="ed-caixa-b">
          <p>
            {release ? `${release.versao} · ` : ""}
            {t("Uma nova forma de reinstalar o Windows.")}
          </p>
          <ul>
            {SECCOES.slice(1).map((s) => (
              <li key={s.id}>
                <Ancora alvo={s.id}>
                  <span>{t(s.nome)}</span>
                  <i>{s.n}</i>
                </Ancora>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="ed-blob" aria-hidden="true">
        <p>
          {t("Sem pen-drive, sem BIOS,")} <em>{t("sem complicações.")}</em>
        </p>
      </div>
      <div className="ed-mini" aria-hidden="true">Vinovim Windows Format</div>

      <div className="ed-chamada">
        <p className="ed-grande">
          {t("Formate o Windows.")} <em>{t("Sem pen-drive.")}</em>
        </p>
        <div className="ed-acoes">
          <DownloadButton release={release} />
          <Ancora className="btn" alvo="como-funciona">
            {t("Como funciona")}
            <Icon nome="arrowRight" tamanho={16} />
          </Ancora>
        </div>
      </div>
    </div>
    </div>
  );
}
