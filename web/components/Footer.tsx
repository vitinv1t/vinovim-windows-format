"use client";

import { useT } from "./Idioma";
import { Logo } from "./Icon";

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
          <span className="lig p">Windows Format</span>
          <a className="lig" href="/ajuda">
            {t("Ajuda")}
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
