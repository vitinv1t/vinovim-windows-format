"use client";

import { useEffect, useRef, useState } from "react";
import Ancora from "./Ancora";
import { AppPreview } from "./AppPreview";
import { DownloadButton } from "./DownloadButton";
import { Icon } from "./Icon";
import { useT } from "./Idioma";
import { SECCOES } from "./Indice";
import { Flor } from "./Flor";
import { useRelease } from "./useRelease";
import type { Release } from "@/lib/release";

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

      <div className="ed-doca" aria-hidden="true">
        <div className="ed-doca-i">
          <AppPreview />
        </div>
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
