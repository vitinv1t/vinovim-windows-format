"use client";

import { useEffect, useState } from "react";
import { Icon, type NomeIcone } from "./Icon";
import { useT } from "./Idioma";

const PASSOS = ["Abre a app e escolhe Reparar o sistema.", "Deixa o DISM e o SFC acabarem sem fechar a janela.", "Reinicia o PC quando a app o pedir."];

/** Exemplo do assistente em ciclo: a pergunta é escrita, a resposta aparece passo a passo e depois recomeça. */
export function AjudaDemo() {
  const t = useT();
  const [fase, setFase] = useState(0);
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFase(6);
      return;
    }
    const id = window.setTimeout(() => {
      if (fase >= 7) {
        setCiclo((c) => c + 1);
        setFase(0);
      } else setFase(fase + 1);
    }, fase === 0 ? 2400 : fase === 7 ? 3200 : 1300);
    return () => window.clearTimeout(id);
  }, [fase]);

  return (
    <div className="ad" aria-hidden="true">
      <div className="ad-barra">
        <i /> <i /> <i />
        <span>{t("Assistente")}</span>
      </div>
      <div className="ad-corpo">
        <div className="ad-user">
          <span key={ciclo} className={fase === 0 ? "escreve" : "feito"}>
            {t("O Windows não arranca depois de formatar")}
          </span>
        </div>
        <div className={`ad-bot${fase >= 1 ? " on" : ""}`}>
          <div className="ad-av">V</div>
          <div className="ad-txt">
            <b>{fase >= 1 ? t("Vamos resolver isto em 3 passos.") : "…"}</b>
            <ol>
              {PASSOS.map((p, i) => (
                <li key={p} className={fase >= i + 2 ? "on" : ""}>
                  <span>{i + 1}</span>
                  {t(p)}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className={`ad-chips${fase >= 5 ? " on" : ""}`}>
          <span>{t("Ver guia completo")}</span>
          <span>{t("Falar com voz")}</span>
        </div>
      </div>
      <div className="ad-input">
        <Icon nome="terminal" tamanho={15} />
        <span>{t("Escreva ou fale…")}</span>
      </div>
    </div>
  );
}

export const AJUDA_PONTOS: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: "terminal", titulo: "Escreva ou fale", texto: "Descreva o problema da forma que lhe for mais fácil." },
  { icone: "fileCheck", titulo: "Respostas da própria app", texto: "Baseadas nos guias da app, sem IA externa." },
  { icone: "wrench", titulo: "Guias passo a passo", texto: "Do erro à solução, sem andar à procura noutros sítios." },
];
