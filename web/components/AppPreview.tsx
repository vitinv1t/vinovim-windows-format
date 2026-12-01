"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Icon, Logo, type NomeIcone } from "./Icon";
import { useT } from "./Idioma";

const PASSOS: { nome: string; icone: NomeIcone }[] = [
  { nome: "Diagnóstico", icone: "scan" },
  { nome: "Modo", icone: "layers" },
  { nome: "Imagem ISO", icone: "disc" },
  { nome: "Confirmação", icone: "shield" },
];

const DIAGNOSTICO = [
  ["Permissão de administrador", "Ativa"],
  ["Espaço em disco", "86,4 GB livres"],
  ["Energia", "Ligado à corrente"],
  ["Ativação do Windows", "Licença digital"],
  ["Saúde do disco", "Sem falhas"],
];

const LOG = [
  "Ponto de restauro criado.",
  "A reduzir C: em 8,0 GB e a criar a partição VINOVIM_BOOT...",
  "Partição VINOVIM_BOOT criada em V:.",
  "A copiar os ficheiros de instalação (6,4 GB)...",
  "Cópia concluída.",
  "Limpeza automática pós-instalação preparada.",
  "bcdedit /set {ramdiskoptions} ramdisksdipath \\boot\\boot.sdi",
  "Entrada criada: o próximo arranque abre o instalador do Windows.",
];

const DURACAO = 4200;

/** Réplica interativa da janela da app, com os 4 passos a correr sozinhos (clique para navegar). */
export function AppPreview() {
  const t = useT();
  const [passo, setPasso] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [tick, setTick] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pausado) return;
    const id = setInterval(() => setPasso((p) => (p + 1) % PASSOS.length), DURACAO);
    return () => clearInterval(id);
  }, [pausado]);

  useEffect(() => {
    setTick(0);
    const id = setInterval(() => setTick((x) => x + 1), 380);
    return () => clearInterval(id);
  }, [passo]);

  // nunca fica parada: depois de um clique, retoma sozinha ao fim de 6 s
  useEffect(() => {
    if (!pausado) return;
    const id = setTimeout(() => setPausado(false), 6000);
    return () => clearTimeout(id);
  }, [pausado, passo]);

  const escolher = (i: number) => {
    setPasso(i);
    setPausado(true);
  };

  return (
    <div className="janela" ref={ref} onMouseLeave={() => setPausado(false)}>
      <div className="barra">
        <Logo tamanho={16} />
        Vinovim Windows Format
        <div className="ctl" aria-hidden="true">
          <span className="sino">
            <Icon nome="bell" tamanho={14} />
            {passo === 0 && tick > 5 && <i>1</i>}
          </span>
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor" /></svg>
          </span>
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" fill="none" stroke="currentColor" /></svg>
          </span>
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 0l10 10M10 0 0 10" stroke="currentColor" /></svg>
          </span>
        </div>
      </div>

      <div className="corpo">
        <div className="lat" role="tablist" aria-label={t("Passos da aplicação")}>
          <div className="topo-lat" aria-hidden="true">
            <Icon nome="panel" tamanho={16} />
            {t("Recolher")}
          </div>
          <div className="sec" aria-hidden="true">{t("ASSISTENTE")}</div>
          {PASSOS.map((p, i) => (
            <button
              key={p.nome}
              role="tab"
              aria-selected={i === passo}
              className={`passo ${i === passo ? "on" : ""} ${i < passo ? "feito" : ""}`}
              onClick={() => escolher(i)}
            >
              {i === passo && <motion.span layoutId="destaque-passo" className="destaque" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <Icon nome={i < passo ? "check" : p.icone} tamanho={16} />
              <span className="n">{t(p.nome)}</span>
            </button>
          ))}
          <div className="base-lat" aria-hidden="true">
            <small>{t("Versão {0}", "4.1.0")}</small>
            <span><Icon nome="sliders" tamanho={15} />{t("Definições")}</span>
            <span className="perigo"><Icon nome="trash" tamanho={15} />{t("Desinstalar")}</span>
          </div>
        </div>

        <div className="cont">
          <AnimatePresence mode="wait">
            <motion.div
              key={passo}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {passo === 0 && (
                <>
                  <div className="p">{t("PASSO 1 DE 4")}</div>
                  <h4>{t("Diagnóstico do sistema")}</h4>
                  <p className="d">Windows 11 Pro 24H2 · x64 · UEFI · {t("pt-PT")}</p>
                  <div className="lista">
                    {DIAGNOSTICO.map(([nome, v], i) => (
                      <motion.div
                        key={nome}
                        className="item"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: tick > i ? 1 : 0.25 }}
                        transition={{ duration: 0.2 }}
                      >
                        <span className="ok">{tick > i ? <Icon nome="check" tamanho={15} /> : null}</span>
                        <span>{t(nome)}</span>
                        <span className="v">{t(v)}</span>
                      </motion.div>
                    ))}
                  </div>
                  <div className="medidor" aria-hidden="true">
                    <div className="mt">
                      <b>{t("{0} livres de {1}", "86,4 GB", "236,8 GB")}</b>
                      <span>{t("Libertar espaço")}</span>
                    </div>
                    <div className="segs">
                      {Array.from({ length: 40 }).map((_, i) => (
                        <i key={i} className={i < 25 ? "u" : i < 29 ? "n" : ""} style={{ opacity: tick * 4 > i ? 1 : 0.2 }} />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {passo === 1 && (
                <>
                  <div className="p">{t("PASSO 2 DE 4")}</div>
                  <h4>{t("Modo de formatação")}</h4>
                  <p className="d">{t("Nenhum dos modos precisa de pen-drive.")}</p>
                  {[
                    ["Modo 1 · Partição temporária", "Arranca diretamente no instalador oficial e instala do zero."],
                    ["Modo 2 · Reinstalação direta", "Corre o setup.exe a partir do próprio Windows."],
                    ["Modo 3 · Reparar o sistema", "DISM, SFC e reagentc. Não apaga nada."],
                  ].map(([nome, d], i) => (
                    <div key={nome} className={`opc ${i === 0 ? "on" : ""}`}>
                      <span className="anel" />
                      <div>
                        <b>{t(nome)}</b>
                        <span>{t(d)}</span>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {passo === 2 && (
                <>
                  <div className="p">{t("PASSO 3 DE 4")}</div>
                  <h4>{t("Imagem oficial do Windows")}</h4>
                  <p className="d">{t("A ISO faz o papel do pen-drive.")}</p>
                  <div className="zona" aria-hidden="true">
                    <span className="anel-p">
                      {tick > 6 ? (
                        <Icon nome="check" tamanho={18} />
                      ) : (
                        <svg width="34" height="34" viewBox="0 0 34 34">
                          <circle cx="17" cy="17" r="14" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                          <circle cx="17" cy="17" r="14" fill="none" stroke="#0078d4" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${Math.min(88, tick * 14)} 88`} transform="rotate(-90 17 17)" />
                        </svg>
                      )}
                    </span>
                    <span>
                      <b>Win11_24H2_Portuguese_x64.iso</b>
                      <small>{tick > 6 ? t("ISO pronta") : t("A preparar a ISO…")}</small>
                    </span>
                    <span className="seg-apagar">{t("Segurar para apagar")}</span>
                  </div>
                  <div className="campo mono">
                    <span>SHA-256</span>
                    <span>{tick > 6 ? t("calculado") : t("a calcular…")}</span>
                  </div>
                  <div className="trilho">
                    <motion.div animate={{ width: `${Math.min(100, tick * 15)}%` }} transition={{ duration: 0.35 }} />
                  </div>
                  <div className="item" style={{ padding: "4px 0", border: 0 }}>
                    <span className="ok">{tick > 6 ? <Icon nome="check" tamanho={15} /> : null}</span>
                    <span>{tick > 6 ? t("Hash verificado · arquitetura e idioma compatíveis") : t("A verificar a ISO…")}</span>
                    <span />
                  </div>
                </>
              )}

              {passo === 3 && (
                <>
                  <div className="p">{t("EXECUÇÃO")}</div>
                  <h4>{tick > 9 ? t("Pronto para reiniciar") : t("A preparar o arranque…")}</h4>
                  <div className="trilho">
                    <motion.div animate={{ width: `${Math.min(100, tick * 11)}%` }} transition={{ duration: 0.35 }} />
                  </div>
                  <div className="log" aria-live="off">
                    {LOG.slice(0, Math.min(LOG.length, tick + 1)).map((l, i) => (
                      <div key={i}>
                        <span className="t">20:4{Math.min(9, i)}</span>
                        {t(l)}
                      </div>
                    ))}
                  </div>
                  {tick > 9 && (
                    <motion.div className="toast" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-hidden="true">
                      <Icon nome="bell" tamanho={14} />
                      <span>
                        <b>{t("Pronto para reiniciar")}</b>
                        <small>{t("Tudo preparado. Ao reiniciar, abre o instalador oficial do Windows.")}</small>
                      </span>
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="rod" aria-hidden="true">
        <span className="b sair">{t("Sair")}</span>
        <span className="b">{t("Voltar")}</span>
        <span className="b p">{passo === 3 ? t("Reiniciar agora") : t("Continuar")}</span>
      </div>
    </div>
  );
}
