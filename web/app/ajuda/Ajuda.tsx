"use client";

import { useIdioma, SeletorIdioma } from "@/components/Idioma";
import { Footer } from "@/components/Footer";
import { Logo } from "@/components/Icon";
import { GITHUB_URL } from "@/lib/config";
import { BotaoLuz } from "@/components/BotaoLuz";
import { AssistenteAjuda } from "@/components/AssistenteAjuda";
import { ITENS, type L4 } from "@/lib/ajudaBase";

const TITULO: L4 = {
  "pt-PT": "Problemas comuns",
  en: "Common problems",
  es: "Problemas comunes",
  "pt-BR": "Problemas comuns",
};
const INTRO: L4 = {
  "pt-PT": "Soluções para o que mais costuma aparecer. Se nada disto resolver, copie o relatório na app e abra um pedido no GitHub.",
  en: "Fixes for what comes up most often. If none of this helps, copy the report from the app and open an issue on GitHub.",
  es: "Soluciones a lo que aparece con más frecuencia. Si nada de esto ayuda, copia el informe desde la app y abre una incidencia en GitHub.",
  "pt-BR": "Soluções para o que mais costuma aparecer. Se nada disso resolver, copie o relatório no app e abra um pedido no GitHub.",
};
const PERGUNTAR: L4 = { "pt-PT": "Perguntar ao assistente", en: "Ask the assistant", es: "Preguntar al asistente", "pt-BR": "Perguntar ao assistente" };
const VOLTAR: L4 = { "pt-PT": "Voltar ao início", en: "Back to home", es: "Volver al inicio", "pt-BR": "Voltar ao início" };
const REPORTAR: L4 = {
  "pt-PT": "Reportar um problema no GitHub",
  en: "Report a problem on GitHub",
  es: "Informar de un problema en GitHub",
  "pt-BR": "Reportar um problema no GitHub",
};

export function Ajuda() {
  const { idioma } = useIdioma();
  return (
    <>
      <header className="nav">
        <div className="caixa">
          <a className="marca" href="/">
            <Logo />
            Vinovim <span>Windows</span>
          </a>
          <span style={{ flex: 1 }} />
          <SeletorIdioma />
          <a className="btn s" href="/">
            {VOLTAR[idioma]}
          </a>
        </div>
      </header>
      <main className="ajuda">
        <h1>{TITULO[idioma]}</h1>
        <p className="intro">{INTRO[idioma]}</p>
        <div className="ajuda-pergunta">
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
        <AssistenteAjuda />
        <div className="lista">
          {ITENS.map((it, i) => (
            <details key={i} open={i === 0}>
              <summary>{it.p[idioma]}</summary>
              <ol>
                {it.r.map((r, j) => (
                  <li key={j}>{r[idioma]}</li>
                ))}
              </ol>
            </details>
          ))}
        </div>
        <a className="btn" href={`${GITHUB_URL}/issues/new/choose`}>
          {REPORTAR[idioma]}
        </a>
      </main>
      <Footer />
    </>
  );
}
