"use client";

import { useIdioma } from "@/components/Idioma";
import { Footer } from "@/components/Footer";
import { EdTopo } from "@/components/EdTopo";
import { Flor } from "@/components/Flor";
import { LogoPilula } from "@/components/Icon";
import { BotaoLuz } from "@/components/BotaoLuz";
import { AssistenteAjuda } from "@/components/AssistenteAjuda";
import { Reveal } from "@/components/Reveal";
import { Titulo } from "@/components/Titulo";
import { ITENS, type L4 } from "@/lib/ajudaBase";
import { rasgado } from "@/lib/rasgado";

const TITULO: L4 = { "pt-PT": "Problemas comuns", en: "Common problems", es: "Problemas comunes", "pt-BR": "Problemas comuns" };
const EM: L4 = { "pt-PT": "resolvidos num instante.", en: "solved in an instant.", es: "resueltos al instante.", "pt-BR": "resolvidos num instante." };
const INTRO: L4 = {
  "pt-PT": "Escreva ou fale com o assistente, ou abra um dos guias abaixo. Cada resposta diz-lhe o que fazer, passo a passo.",
  en: "Type or speak to the assistant, or open one of the guides below. Each answer tells you what to do, step by step.",
  es: "Escriba o hable con el asistente, o abra una de las guías de abajo. Cada respuesta le dice qué hacer, paso a paso.",
  "pt-BR": "Escreva ou fale com o assistente, ou abra um dos guias abaixo. Cada resposta diz o que fazer, passo a passo.",
};
const PERGUNTAR: L4 = { "pt-PT": "Perguntar ao assistente", en: "Ask the assistant", es: "Preguntar al asistente", "pt-BR": "Perguntar ao assistente" };
const GUIAS: L4 = { "pt-PT": "Guias passo a passo", en: "Step-by-step guides", es: "Guías paso a paso", "pt-BR": "Guias passo a passo" };

export function Ajuda() {
  const { idioma } = useIdioma();
  return (
    <>
      <EdTopo />
      <main className="ajuda aj">
        <section className="aj-hero">
          <div className="ed-ceu" aria-hidden="true" />
          <div className="ed-raios" aria-hidden="true" />
          <Flor />
          <div className="aj-hero-c">
            <LogoPilula />
            <h1>
              {TITULO[idioma]} <em>{EM[idioma]}</em>
            </h1>
            <p>{INTRO[idioma]}</p>
            <BotaoLuz
              onClick={() => {
                const campo = document.querySelector<HTMLTextAreaElement>(".assist textarea");
                campo?.scrollIntoView({ behavior: "smooth", block: "center" });
                campo?.focus({ preventScroll: true });
              }}
            >
              {PERGUNTAR[idioma]}
            </BotaoLuz>
          </div>
        </section>

        <section id="guias" className="ed-s ed-pap ed-rasga aj-corpo" style={{ clipPath: rasgado(41) }}>
          <div className="wrap">
            <Reveal className="aj-ass">
              <AssistenteAjuda />
            </Reveal>
            <Titulo className="ed-h aj-h" texto={GUIAS[idioma]} />
            <div className="aj-grade">
              {ITENS.map((it, i) => (
                <Reveal key={i} atraso={(i % 2) * 0.08}>
                  <details className="aj-cartao" open={i === 0}>
                    <summary>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {it.p[idioma]}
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
      <Footer />
    </>
  );
}
