"use client";

import Ancora from "./Ancora";
import { SeletorIdioma, useT } from "./Idioma";
import { Logo } from "./Icon";

export function Nav() {
  const t = useT();
  return (
    <header className="nav">
      <div className="caixa">
        <a className="marca" href="/" aria-label={t("Vinovim Windows Format, início")}>
          <Logo />
          Vinovim <span>Windows</span>
        </a>
        <nav className="links" aria-label={t("Secções")}>
          <Ancora alvo="como-funciona">{t("Como funciona")}</Ancora>
          <Ancora alvo="modos">{t("Modos")}</Ancora>
          <Ancora alvo="seguranca">{t("Segurança")}</Ancora>
          <Ancora alvo="perguntas">{t("Perguntas")}</Ancora>
          <a href="/ajuda">{t("Ajuda")}</a>
        </nav>
        <SeletorIdioma />
        <Ancora className="btn s p" alvo="download">
          {t("Descarregar")}
        </Ancora>
      </div>
    </header>
  );
}
