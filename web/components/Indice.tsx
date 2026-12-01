"use client";

import { useEffect, useState } from "react";
import Ancora from "./Ancora";
import { useT } from "./Idioma";

export const SECCOES = [
  { id: "inicio", nome: "Início", n: "I" },
  { id: "como-funciona", nome: "Como funciona", n: "II" },
  { id: "modos", nome: "Modos", n: "III" },
  { id: "seguranca", nome: "Segurança", n: "IV" },
  { id: "aplicacao", nome: "A aplicação", n: "V" },
  { id: "ajuda", nome: "Ajuda", n: "VI" },
  { id: "download", nome: "Descarregar", n: "VII" },
  { id: "perguntas", nome: "Perguntas", n: "VIII" },
] as const;

/** Índice fixo à esquerda, com algarismos romanos: mostra onde estamos e leva a cada secção. */
export function Indice() {
  const t = useT();
  const [ativa, setAtiva] = useState("inicio");

  useEffect(() => {
    const els = SECCOES.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setAtiva(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, []);

  return (
    <nav className="ed-indice" aria-label={t("Secções")}>
      <b className="ed-indice-t">
        Vinovim
        <br />
        Windows Format
      </b>
      <ul>
        {SECCOES.map((s) => (
          <li key={s.id} className={ativa === s.id ? "on" : ""}>
            <Ancora alvo={s.id}>
              <span>{t(s.nome)}</span>
              <i>{s.n}</i>
            </Ancora>
          </li>
        ))}
      </ul>
    </nav>
  );
}
