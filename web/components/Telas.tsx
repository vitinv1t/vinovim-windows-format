"use client";

import { useRef } from "react";
import { useScrollVar } from "@/lib/useScrollVar";
import { useT } from "./Idioma";

/** Imagens reais do sistema de ajuda (capturas do assistente no site). */
export function Telas() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useScrollVar(ref);
  return (
    <div ref={ref} className="ed-telas">
      <figure>
        <div className="ed-tela">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ajuda/assistente.png" alt={t("Assistente Vinovim: perguntas sugeridas")} width={726} height={350} loading="lazy" />
        </div>
        <figcaption>
          <b>{t("Perguntas escritas")}</b>
          {t("Escreva o problema como o diria a um amigo. O assistente responde com o passo certo e pede-lhe um voto.")}
        </figcaption>
      </figure>
      <figure>
        <div className="ed-tela">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ajuda/campo-voz.png" alt={t("Campo de pergunta com microfone")} width={706} height={85} loading="lazy" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ajuda/botao.png" alt={t("Botão Perguntar ao assistente")} width={286} height={82} loading="lazy" className="peq" />
        </div>
        <figcaption>
          <b>{t("Perguntas por voz")}</b>
          {t("Carregue no microfone e fale. O brilho mexe com a sua voz e o texto aparece à medida que fala.")}
        </figcaption>
      </figure>
    </div>
  );
}
