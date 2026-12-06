"use client";

import { useEffect, useRef, useState } from "react";
import { useIdioma } from "@/components/Idioma";
import { RodapeCinema, Topo } from "@/components/Cinema";
import { Palavras, Rotulo } from "@/components/CinemaUI";
import { Icon } from "@/components/Icon";
import { AssistenteAjuda } from "@/components/AssistenteAjuda";
import { Reveal } from "@/components/Reveal";
import { ITENS, type L4 } from "@/lib/ajudaBase";

const TITULO: L4 = { "pt-PT": "Problemas comuns resolvidos num instante.", en: "Common problems solved in an instant.", es: "Problemas comunes resueltos al instante.", "pt-BR": "Problemas comuns resolvidos num instante." };
const ROTULO: L4 = { "pt-PT": "Ajuda inteligente", en: "Smart help", es: "Ayuda inteligente", "pt-BR": "Ajuda inteligente" };
const INTRO: L4 = {
  "pt-PT": "Escreva ou fale com o assistente, ou abra um dos guias abaixo. Cada resposta diz-lhe o que fazer, passo a passo.",
  en: "Type or speak to the assistant, or open one of the guides below. Each answer tells you what to do, step by step.",
  es: "Escriba o hable con el asistente, o abra una de las guías de abajo. Cada respuesta le dice qué hacer, paso a paso.",
  "pt-BR": "Escreva ou fale com o assistente, ou abra um dos guias abaixo. Cada resposta diz o que fazer, passo a passo.",
};
const PERGUNTAR: L4 = { "pt-PT": "Perguntar ao assistente", en: "Ask the assistant", es: "Preguntar al asistente", "pt-BR": "Perguntar ao assistente" };
const GUIAS: L4 = { "pt-PT": "Guias passo a passo", en: "Step-by-step guides", es: "Guías paso a paso", "pt-BR": "Guias passo a passo" };
const GUIAS_R: L4 = { "pt-PT": "Do erro à solução", en: "From error to solution", es: "Del error a la solución", "pt-BR": "Do erro à solução" };

export function Ajuda() {
  const { idioma } = useIdioma();
  const [entrou, setEntrou] = useState(false);
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setEntrou(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <>
      <Topo />
      <main className="cn ajuda aj">
        <section ref={raiz} className={`cn-aj-h${entrou ? " entrou" : ""}`}>
          <div className="cn-aj-halo" aria-hidden="true" />
          <div className="cn-w cn-aj-t">
            <Rotulo icone="terminal" cor="rosa">{ROTULO[idioma]}</Rotulo>
            <h1>{TITULO[idioma]}</h1>
            <p>{INTRO[idioma]}</p>
            <button
              type="button"
              className="cn-btn cn-btn-p"
              onClick={() => {
                const campo = document.querySelector<HTMLTextAreaElement>(".assist textarea");
                campo?.scrollIntoView({ behavior: "smooth", block: "center" });
                campo?.focus({ preventScroll: true });
              }}
            >
              {PERGUNTAR[idioma]}
              <Icon nome="arrowRight" tamanho={16} />
            </button>
          </div>
        </section>

        <section className="cn-s cn-aj-a">
          <div className="cn-w">
            <Reveal className="aj-ass">
              <AssistenteAjuda />
            </Reveal>
          </div>
        </section>

        <section id="guias" className="cn-s cn-aj-g">
          <div className="cn-w">
            <div className="cn-cab">
              <Rotulo icone="wrench" cor="ambar">{GUIAS_R[idioma]}</Rotulo>
              <Palavras texto={GUIAS[idioma]} />
            </div>
            <div className="aj-grade cn-ajg">
              {ITENS.map((it, i) => (
                <Reveal key={i} atraso={(i % 2) * 0.08}>
                  <details className="aj-cartao" open={i === 0}>
                    <summary>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {it.p[idioma]}
                      <Icon nome="plus" tamanho={18} />
                    </summary>
                    <ol>
                      {it.r.map((r, j) => (
                        <li key={j}>{r[idioma]}</li>
                      ))}
                    </ol>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <RodapeCinema />
    </>
  );
}
