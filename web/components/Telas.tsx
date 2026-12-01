"use client";

import { useEffect, useRef } from "react";
import { VozBrilho } from "./VozBrilho";
import { useIdioma, useT } from "./Idioma";
import { ITENS } from "@/lib/ajudaBase";

/** Duas telas "pintadas" com um cartão claro por cima, como no vídeo: a pergunta escrita e a pergunta por voz. */
export function Telas() {
  const t = useT();
  const { idioma } = useIdioma();
  const nivel = useRef(0);

  // volume falso para mostrar o brilho da voz a reagir
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = () => {
      const s = (performance.now() - t0) / 1000;
      const v = 0.45 + 0.35 * Math.sin(s * 2.1) * Math.sin(s * 0.7 + 1) + 0.15 * Math.sin(s * 7);
      nivel.current = Math.max(0, Math.min(1, v));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="ed-telas">
      <figure>
        <div className="ed-tela t1">
          <div className="ed-cartao">
            <b>{t("Perguntar por texto")}</b>
            <div className="ed-entrada">
              <span>{ITENS[2].p[idioma]}</span>
              <i>↑</i>
            </div>
          </div>
        </div>
        <figcaption>
          <b>{t("Perguntas escritas")}</b>
          {t("Escreva o problema como o diria a um amigo. O assistente responde com o passo certo e pede-lhe um voto.")}
        </figcaption>
      </figure>
      <figure>
        <div className="ed-tela t2">
          <div className="ed-cartao">
            <b>{t("Perguntar por voz")}</b>
            <VozBrilho nivel={nivel} ativo={true} processando={false}>
              <div className="ed-entrada voz">
                <span>{t("Fale a sua pergunta")}</span>
                <i>●</i>
              </div>
            </VozBrilho>
          </div>
        </div>
        <figcaption>
          <b>{t("Perguntas por voz")}</b>
          {t("Carregue no microfone e fale. O brilho mexe com a sua voz e o texto aparece à medida que fala.")}
        </figcaption>
      </figure>
    </div>
  );
}
