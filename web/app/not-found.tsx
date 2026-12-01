"use client";

import { useT } from "@/components/Idioma";
import { Logo } from "@/components/Icon";

export default function NaoEncontrado() {
  const t = useT();
  return (
    <main className="ecra">
      <div className="cx">
        <Logo tamanho={40} />
        <h1>{t("Página não encontrada")}</h1>
        <p>{t("O endereço não existe ou mudou de sítio.")}</p>
        <a className="btn" href="/">
          {t("Voltar ao início")}
        </a>
      </div>
    </main>
  );
}
