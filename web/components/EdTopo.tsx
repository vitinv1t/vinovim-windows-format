"use client";

import { SeletorIdioma, useT } from "./Idioma";
import { Logo } from "./Icon";

/** Barra do topo: marca e edição à esquerda; idioma, ajuda, e o aviso de lançamento à direita. */
export function EdTopo() {
  const t = useT();
  return (
    <header className="ed-topo">
      <a className="ed-marca" href="/" aria-label={t("Vinovim Windows Format, início")}>
        <Logo tamanho={22} />
        <b>Vinovim Windows Format</b>
        <span>{t("Edição 4.2")}</span>
      </a>
      <span style={{ flex: 1 }} />
      <SeletorIdioma />
      <a className="ed-lig" href="/ajuda">
        {t("Ajuda")}
      </a>
      <span className="ed-pilula embreve">{t("Em breve")}</span>
    </header>
  );
}
