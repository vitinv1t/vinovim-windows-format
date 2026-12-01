"use client";

import Ancora from "./Ancora";
import { GITHUB_URL } from "@/lib/config";
import { useT } from "./Idioma";
import { Icon, Logo } from "./Icon";

export function Footer() {
  const t = useT();
  return (
    <footer>
      <div className="wrap">
        <div className="linhas">
          <a className="marca" href="/">
            <Logo tamanho={28} />
            Vinovim
          </a>
          <span className="e" />
          <Ancora className="lig p" alvo="download">
            Windows Format
          </Ancora>
          <a className="lig" href="/ajuda">
            {t("Ajuda")}
          </a>
          <a className="lig" href={GITHUB_URL}>
            {t("Código no GitHub")}
            <Icon nome="arrowUpRight" tamanho={15} />
          </a>
        </div>
        <div className="gigante" aria-hidden="true">
          vinovim<span>.</span>
        </div>
        <div className="peq">
          <span>© 2026 Vinovim</span>
          <span>{t("Windows é marca da Microsoft. Projeto independente.")}</span>
        </div>
      </div>
    </footer>
  );
}
