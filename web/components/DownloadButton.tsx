"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { useT } from "./Idioma";
import type { Release } from "@/lib/release";
import { useRelease } from "./useRelease";
import { EM_BREVE } from "@/lib/config";

type NavegadorComUA = Navigator & {
  userAgentData?: { getHighEntropyValues(dicas: string[]): Promise<{ architecture?: string; bitness?: string }> };
};

function tamanhoMb(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(0)} MB`;
}

/** Conta no máximo uma vez por browser e por versão, para as transferências de teste não inflacionarem o número. */
function contar(arquitetura: "x64" | "arm64", versao: string) {
  try {
    const chave = `vv_contado_${versao}`;
    if (localStorage.getItem(chave)) return;
    localStorage.setItem(chave, "1");
  } catch {
    /* sem armazenamento: conta na mesma */
  }
  try {
    const corpo = new Blob([JSON.stringify({ arquitetura })], { type: "application/json" });
    if (!navigator.sendBeacon?.("/api/contar", corpo))
      void fetch("/api/contar", { method: "POST", body: corpo, keepalive: true });
  } catch {
    /* nunca bloqueia */
  }
}

/** Botão principal: mostra a versão e o tamanho da release mais recente e escolhe x64 ou ARM64. */
export function DownloadButton({ release: inicial, alternativa = false, escuro = false }: { release: Release | null; alternativa?: boolean; escuro?: boolean }) {
  const release = useRelease(inicial);
  const t = useT();
  const [arm, setArm] = useState(false);

  useEffect(() => {
    const nav = navigator as NavegadorComUA;
    nav.userAgentData
      ?.getHighEntropyValues(["architecture"])
      .then((v) => setArm(v.architecture === "arm"))
      .catch(() => {});
  }, []);

  if (EM_BREVE) {
    return (
      <span className={`btn ${escuro ? "k" : "p"} embreve`} aria-disabled="true">
        {t("Em breve")}
      </span>
    );
  }

  if (!release || !(release.setupX64 || release.setupArm64 || release.x64 || release.arm64)) {
    return (
      <a className={`btn ${escuro ? "k" : "p"}`} aria-disabled="true">
        <Icon nome="download" />
        {t("Primeira versão a sair")}
      </a>
    );
  }

  // Instalador (se existir) é o principal; o .exe portátil fica como alternativa.
  const portatil = (arm && release.arm64 ? release.arm64 : release.x64) ?? release.arm64;
  const instalador = (arm && release.setupArm64 ? release.setupArm64 : release.setupX64) ?? release.setupArm64;
  const principal = instalador ?? portatil;
  if (!principal) return null;
  const ehArm = principal === release.arm64 || principal === release.setupArm64;

  return (
    <>
      <a className={`btn ${escuro ? "k" : "p"}`} href={principal.url} onClick={() => contar(ehArm ? "arm64" : "x64", release?.versao ?? "?")}>
        <Icon nome="download" />
        {t("Descarregar")} {release.versao}
        <small>
          {instalador ? t("Instalador") : ehArm ? "ARM64" : "x64"} · {tamanhoMb(principal.tamanho)}
        </small>
      </a>
      {alternativa && instalador && portatil && (
        <a className="btn" href={portatil.url} onClick={() => contar(ehArm ? "arm64" : "x64", release?.versao ?? "?")}>
          {t("Versão portátil")}
          <small>{tamanhoMb(portatil.tamanho)}</small>
        </a>
      )}
    </>
  );
}
