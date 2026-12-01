"use client";

import { useRef } from "react";
import { useScrollVar } from "@/lib/useScrollVar";
import { useT } from "./Idioma";

const PASSOS = [
  ["Descarregue o instalador", "Menos de 60 MB, sem pen-drive."],
  ["Abra e aceite o aviso do Windows", "A app pede administrador para mexer no disco."],
  ["Escolha o modo e a ISO", "A app descarrega a ISO oficial ou usa a que já tem."],
  ["Escreva FORMATAR e deixe correr", "No fim, o Windows novo arranca sozinho."],
];

/** Linha do tempo cujo fio se preenche com o scroll e acende cada ponto, como a dos lançamentos no vídeo. */
export function Linha() {
  const ref = useRef<HTMLOListElement>(null);
  useScrollVar(ref);
  const t = useT();
  return (
    <ol ref={ref} className="ed-linha">
      <span className="fio" aria-hidden="true" />
      {PASSOS.map(([a, b], i) => (
        <li key={a} style={{ ["--i" as string]: i }}>
          <i aria-hidden="true" />
          <b>{t(a)}</b>
          <span>{t(b)}</span>
        </li>
      ))}
    </ol>
  );
}
