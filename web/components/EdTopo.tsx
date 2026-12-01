"use client";

import Ancora from "./Ancora";
import { SeletorIdioma, useT } from "./Idioma";
import { Logo } from "./Icon";
import { GITHUB_URL } from "@/lib/config";

/** Barra do topo: marca e edição à esquerda; idioma, ajuda, GitHub e o botão de descarregar à direita. */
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
      <a className="ed-lig" href={GITHUB_URL}>
        GitHub
      </a>
      <Ancora className="ed-pilula" alvo="download">
        {t("Descarregar")}
      </Ancora>
    </header>
  );
}
