"use client";

import { DownloadButton } from "./DownloadButton";
import { Icon } from "./Icon";
import { useIdioma, useT } from "./Idioma";
import { useRelease } from "./useRelease";
import { URL_RELEASES, formatarData, formatarTamanho, type Release } from "@/lib/release";

const REQUISITOS = [
  "15 GB livres no disco do Windows",
  "ISO oficial do Windows 10 ou 11",
  "Conta de administrador",
  "Portátil ligado ao carregador",
];

export function DownloadPainel({ release: inicial }: { release: Release | null }) {
  const release = useRelease(inicial);
  const t = useT();
  const { idioma } = useIdioma();
  const sha = release?.sha256sums;
  const ficheiro = release?.setupX64 ?? release?.x64;

  return (
    <>
      <div className="a">
        <div className="rot">
          <i /> {t("Download")}
        </div>
        <h2>{release ? t("Versão {0}", release.versao.replace(/^v/, "")) : t("Primeira versão a caminho")}</h2>
        <p className="lead">{t("Instale em dois cliques. A app abre em ecrã inteiro, pede permissão de administrador e guia-o pelos 4 passos.")}</p>
        <div className="acoes">
          <DownloadButton release={release} alternativa escuro />
        </div>
        {sha && ficheiro && (
          <p className="cmdl">
            {t("Verificar:")} <a href={sha.url}>SHA256SUMS.txt</a> · Get-FileHash .\{ficheiro.nome} -Algorithm SHA256
          </p>
        )}
      </div>
      <div className="b">
        <dl>
          <dt>{t("Versão")}</dt>
          <dd>{release?.versao ?? t("Em preparação")}</dd>
          <dt>{t("Publicada")}</dt>
          <dd>{release ? formatarData(release.data, idioma) : "-"}</dd>
          <dt>{t("Tamanho")}</dt>
          <dd>{ficheiro ? formatarTamanho(ficheiro.tamanho) : "-"}</dd>
          <dt>{t("Sistemas")}</dt>
          <dd>{t("Windows 10 e 11")}</dd>
          <dt>{t("Processador")}</dt>
          <dd>{t("x64 e ARM64")}</dd>
          {(inicial?.transferencias ?? 0) >= 25 && (
            <>
              <dt>{t("Transferências")}</dt>
              <dd>{inicial!.transferencias!.toLocaleString(idioma)}</dd>
            </>
          )}
          <dt>{t("Todas as versões")}</dt>
          <dd>
            <a href={URL_RELEASES}>GitHub Releases</a>
          </dd>
        </dl>
        <div className="req">
          {REQUISITOS.map((r) => (
            <div key={r}>
              <Icon nome="check" tamanho={15} />
              {t(r)}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
