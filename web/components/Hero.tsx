"use client";

import Ancora from "./Ancora";
import { motion } from "framer-motion";
import { AppPreview } from "./AppPreview";
import { DownloadButton } from "./DownloadButton";
import { Icon } from "./Icon";
import { useT } from "./Idioma";
import type { Release } from "@/lib/release";
import { useRelease } from "./useRelease";

const entrar = (atraso: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: atraso, ease: [0.22, 1, 0.36, 1] as const },
});

/** Cartão lima: o disco a ser dividido, a ideia central do produto. */
function CartaoDisco() {
  const t = useT();
  return (
    <div className="cartao-disco">
      <div className="topo">
        <span>{t("Disco 0")}</span>
        <span>{t("sem pen-drive")}</span>
      </div>
      <div className="peca" aria-hidden="true">
        <div className="linha-disco">
          <div className="pilula">C: Windows</div>
          <div className="pilula b">V:</div>
        </div>
        <div className="legenda-disco"><i />VINOVIM_BOOT · 8 GB</div>
      </div>
      <div>
        <div className="grande">
          8<small>GB</small>
        </div>
        <p>{t("de disco viram o instalador. Depois desaparecem sozinhos.")}</p>
      </div>
    </div>
  );
}

export function Hero({ release: inicial }: { release: Release | null }) {
  const release = useRelease(inicial);
  const t = useT();
  return (
    <div className="hero">
      <div className="wrap">
        <motion.div className="rot" {...entrar(0)}>
          <i /> {release ? `${release.versao} · ` : ""}{t("Windows 10 e Windows 11")}
        </motion.div>
        <motion.h1 {...entrar(0.05)}>
          {t("Formate o Windows.")} <em>{t("Sem pen-drive.")}</em>
        </motion.h1>

        <motion.div className="sob" {...entrar(0.15)}>
          <div>
            <p className="lead">
              {t("Para quem não tem pen-drive ou tem o \"Repor este PC\" avariado. A app prepara o instalador oficial da Microsoft no próprio disco e arranca diretamente nele.")}
            </p>
            <div className="meta">
              <span>
                <b>{t("Gratuito")}</b> {t("e sem anúncios")}
              </span>
              <span>
                <b>{t("Instalador")}</b> {t("simples e desinstalável")}
              </span>
              <span>
                <b>{t("Código aberto")}</b>
              </span>
            </div>
          </div>
          <div className="acoes">
            <DownloadButton release={release} />
            <Ancora className="btn" alvo="como-funciona">
              {t("Como funciona")}
              <Icon nome="arrowRight" tamanho={16} />
            </Ancora>
          </div>
        </motion.div>

        <motion.div
          className="palco"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <CartaoDisco />
          <AppPreview />
        </motion.div>
      </div>
    </div>
  );
}
