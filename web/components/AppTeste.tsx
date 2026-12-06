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

const DIAG: [string, string][] = [
  ["Permissão de administrador", "Ativa"],
  ["Espaço em disco", "86,4 GB livres"],
  ["Energia", "Ligado à corrente"],
  ["Ativação do Windows", "Licença digital"],
  ["Saúde do disco", "Sem falhas"],
  ["BitLocker", "Desativado"],
];

const MODOS: [string, string][] = [
  ["Modo 1 · Partição temporária", "Arranca diretamente no instalador oficial e instala do zero."],
  ["Modo 2 · Reinstalação direta", "Corre o setup.exe a partir do próprio Windows."],
  ["Modo 3 · Reparar o sistema", "DISM, SFC e reagentc. Não apaga nada."],
];

const LOG = [
  "Ponto de restauro criado.",
  "A reduzir C: em 8,0 GB e a criar a partição VINOVIM_BOOT...",
  "Partição VINOVIM_BOOT criada em V:.",
  "A copiar os ficheiros de instalação (6,4 GB)...",
  "Cópia concluída.",
  "Limpeza automática pós-instalação preparada.",
  "Entrada criada: o próximo arranque abre o instalador do Windows.",
];

type Fase = "repouso" | "carregar" | "armado";

/** Botão que muda de forma: "Deseja…?" → roda → ação. Igual ao da app. */
function Pilula({ pergunta, acao, perigo, ao, desativado }: { pergunta: string; acao: string; perigo?: boolean; ao: () => void; desativado?: boolean }) {
  const [fase, setFase] = useState<Fase>("repouso");
  useEffect(() => {
    if (fase === "carregar") {
      const id = setTimeout(() => setFase("armado"), 900);
      return () => clearTimeout(id);
    }
    if (fase === "armado") {
      const id = setTimeout(() => setFase("repouso"), 7000);
      return () => clearTimeout(id);
    }
  }, [fase]);
  return (
    <button
      type="button"
      disabled={desativado}
      className={`at-pil${perigo ? " perigo" : ""} ${fase}`}
      onClick={() => {
        if (fase === "repouso") setFase("carregar");
        else if (fase === "armado") ao();
      }}
    >
      {fase === "carregar" && <i className="gira" aria-hidden="true" />}
      <span>{fase === "armado" ? acao : fase === "carregar" ? "" : pergunta}</span>
    </button>
  );
}

/** Versão de demonstração e jogável da janela da app: tudo funciona, mas nada toca no PC de quem visita. */
export function AppTeste({ aoMudar, compacto = false }: { aoMudar?: () => void; compacto?: boolean }) {
  const t = useT();
  const [recolhido, setRecolhido] = useState(compacto);
  useEffect(() => setRecolhido(compacto), [compacto]);
  const [passo, setPasso] = useState(0);
  const [tick, setTick] = useState(0);
  const [modo, setModo] = useState(0);
  const [iso, setIso] = useState(0); // 0 vazio, 1..99 a carregar, 100 pronto
  const [exec, setExec] = useState(-1); // -1 fora, 0.. linhas do registo
  const [toast, setToast] = useState(false);
  const isoTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (passo !== 0) return;
    setTick(0);
    const id = setInterval(() => setTick((x) => (x >= DIAG.length ? x : x + 1)), 380);
    return () => clearInterval(id);
  }, [passo]);

  useEffect(() => () => {
    if (isoTimer.current) clearInterval(isoTimer.current);
  }, []);

  useEffect(() => {
    if (exec < 0 || exec >= LOG.length) return;
    const id = setTimeout(() => setExec((x) => x + 1), 650);
    return () => clearTimeout(id);
  }, [exec]);

  const baixar = () => {
    if (iso > 0 && iso < 100) return;
    setIso(1);
    isoTimer.current = setInterval(() => {
      setIso((p) => {
        if (p >= 100) {
          if (isoTimer.current) clearInterval(isoTimer.current);
          return 100;
        }
        return Math.min(100, p + 4);
      });
    }, 110);
  };

  const pronto = [tick >= DIAG.length, true, iso === 100 || modo === 2, true][passo];
  const emExec = exec >= 0;
  const feito = exec >= LOG.length;

  const ir = (n: number) => {
    if (emExec) return;
    setPasso(Math.max(0, Math.min(3, n)));
    aoMudar?.();
  };
  const reiniciar = () => {
    setPasso(0);
    setModo(0);
    setIso(0);
    setExec(-1);
    setToast(false);
    if (isoTimer.current) clearInterval(isoTimer.current);
  };

  return (
    <div className={`janela at${recolhido ? " rec" : ""}`}>
      <div className="barra">
        <Logo tamanho={16} />
        Vinovim Windows Format
        <div className="ctl" aria-hidden="true">
          <span><svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor" /></svg></span>
          <span><svg width="10" height="10" viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" fill="none" stroke="currentColor" /></svg></span>
          <span><svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 0l10 10M10 0 0 10" stroke="currentColor" /></svg></span>
        </div>
      </div>

      <div className="corpo">
        <div className="lat" role="tablist" aria-label={t("Passos da aplicação")}>
          <button type="button" className="topo-lat at-rec" aria-pressed={recolhido} aria-label={recolhido ? t("Expandir") : t("Recolher")} onClick={() => setRecolhido((r) => !r)}>
            <Icon nome="panel" tamanho={16} />
            <span className="n">{recolhido ? t("Expandir") : t("Recolher")}</span>
          </button>
          <div className="sec" aria-hidden="true">{t("ASSISTENTE")}</div>
          {PASSOS.map((p, i) => (
            <button key={p.nome} role="tab" aria-selected={i === passo} className={`passo ${i === passo ? "on" : ""} ${i < passo ? "feito" : ""}`} onClick={() => ir(i)}>
              {i === passo && <motion.span layoutId="at-destaque" className="destaque" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
              <Icon nome={i < passo ? "check" : p.icone} tamanho={16} />
              <span className="n">{t(p.nome)}</span>
            </button>
          ))}
          <div className="base-lat" aria-hidden="true">
            <small>{t("Versão {0}", "4.2.5")}</small>
            <span><Icon nome="sliders" tamanho={15} /><em className="n">{t("Definições")}</em></span>
          </div>
        </div>

        <div className="cont">
          <AnimatePresence mode="wait">
            <motion.div key={`${passo}${emExec}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.22, ease: "easeOut" }}>
              {passo === 0 && (
                <>
                  <div className="p">{t("PASSO 1 DE 4")}</div>
                  <h4>{t("Diagnóstico do sistema")}</h4>
                  <p className="d">Windows 11 Pro 24H2 · x64 · UEFI</p>
                  <div className="lista">
                    {DIAG.map(([nome, v], i) => (
                      <div key={nome} className="item" style={{ opacity: tick > i ? 1 : 0.28, transition: "opacity .25s" }}>
                        <span className="ok">{tick > i ? <Icon nome="check" tamanho={15} /> : null}</span>
                        <span>{t(nome)}</span>
                        <span className="v">{t(v)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {passo === 1 && (
                <>
                  <div className="p">{t("PASSO 2 DE 4")}</div>
                  <h4>{t("Modo de formatação")}</h4>
                  <p className="d">{t("Nenhum dos modos precisa de pen-drive.")}</p>
                  {MODOS.map(([nome, d], i) => (
                    <button key={nome} type="button" className={`opc at-opc ${i === modo ? "on" : ""}`} onClick={() => setModo(i)} role="radio" aria-checked={i === modo}>
                      <span className="anel" />
                      <div>
                        <b>{t(nome)}</b>
                        <span>{t(d)}</span>
                      </div>
                    </button>
                  ))}
                </>
              )}

              {passo === 2 && (
                <>
                  <div className="p">{t("PASSO 3 DE 4")}</div>
                  <h4>{t("Imagem oficial do Windows")}</h4>
                  <p className="d">{modo === 2 ? t("Neste modo a ISO é opcional.") : t("A ISO faz o papel do pen-drive.")}</p>
                  <button type="button" className="zona at-zona" onClick={baixar}>
                    <span className="anel-p">
                      {iso === 100 ? (
                        <Icon nome="check" tamanho={18} />
                      ) : iso > 0 ? (
                        <svg width="34" height="34" viewBox="0 0 34 34">
                          <circle cx="17" cy="17" r="14" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
                          <circle cx="17" cy="17" r="14" fill="none" stroke="#0078d4" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(iso / 100) * 88} 88`} transform="rotate(-90 17 17)" />
                        </svg>
                      ) : (
                        <Icon nome="download" tamanho={18} />
                      )}
                    </span>
                    <span>
                      <b>{iso === 0 ? t("Descarregar a ISO oficial") : "Win11_24H2_Portuguese_x64.iso"}</b>
                      <small>{iso === 0 ? t("Clique para descarregar (simulação)") : iso === 100 ? t("ISO pronta") : `${iso}%`}</small>
                    </span>
                  </button>
                  <div className="trilho">
                    <div style={{ width: `${iso}%`, transition: "width .15s linear" }} />
                  </div>
                  <div className="item" style={{ padding: "4px 0", border: 0 }}>
                    <span className="ok">{iso === 100 ? <Icon nome="check" tamanho={15} /> : null}</span>
                    <span>{iso === 100 ? t("Hash verificado · arquitetura e idioma compatíveis") : t("À espera da ISO…")}</span>
                    <span />
                  </div>
                </>
              )}

              {passo === 3 && !emExec && (
                <>
                  <div className="p">{t("PASSO 4 DE 4")}</div>
                  <h4>{t("Confirmação")}</h4>
                  <p className="d">{t("Só depois de confirmar é que a app altera alguma coisa.")}</p>
                  <div className="lista">
                    <div className="item"><span className="ok"><Icon nome="check" tamanho={15} /></span><span>{t("Modo")}</span><span className="v">{t(MODOS[modo][0])}</span></div>
                    <div className="item"><span className="ok"><Icon nome="check" tamanho={15} /></span><span>{t("Imagem ISO")}</span><span className="v">{iso === 100 ? "Win11_24H2_x64" : t("Opcional")}</span></div>
                    <div className="item"><span className="ok"><Icon nome="check" tamanho={15} /></span><span>{t("Ponto de restauro")}</span><span className="v">{t("Será criado")}</span></div>
                  </div>
                  <p className="at-dica">{t("Quando estiver pronto, confirme:")}</p>
                  <div className="at-pils">
                    <Pilula pergunta={t("Deseja formatar?")} acao={t("Formatar")} ao={() => setExec(0)} />
                    <Pilula perigo pergunta={t("Deseja cancelar?")} acao={t("Cancelar")} ao={() => ir(2)} />
                  </div>
                </>
              )}

              {passo === 3 && emExec && (
                <>
                  <div className="p">{t("EXECUÇÃO")}</div>
                  <h4>{feito ? t("Pronto para reiniciar") : t("A preparar o arranque…")}</h4>
                  <div className="trilho">
                    <div style={{ width: `${Math.min(100, (exec / LOG.length) * 100)}%`, transition: "width .5s" }} />
                  </div>
                  <div className="log" aria-live="polite">
                    {LOG.slice(0, Math.min(LOG.length, exec + 1)).map((l, i) => (
                      <div key={i}>
                        <span className="t">20:4{Math.min(9, i)}</span>
                        {t(l)}
                      </div>
                    ))}
                  </div>
                  {toast && (
                    <motion.div className="toast" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <Icon nome="bell" tamanho={14} />
                      <span>
                        <b>{t("Simulação concluída")}</b>
                        <small>{t("Nada foi alterado no seu PC. Na app real, o PC reiniciaria agora no instalador do Windows.")}</small>
                      </span>
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="rod">
        <button type="button" className="b sair" onClick={reiniciar}>{t("Sair")}</button>
        {!emExec && passo > 0 && <button type="button" className="b" onClick={() => ir(passo - 1)}>{t("Voltar")}</button>}
        {!emExec && passo < 3 && (
          <button type="button" className={`b p${pronto ? "" : " off"}`} disabled={!pronto} onClick={() => ir(passo + 1)}>
            {t("Continuar")}
          </button>
        )}
        {emExec && feito && (
          <button type="button" className="b p" onClick={() => setToast(true)}>
            {t("Reiniciar agora")}
          </button>
        )}
      </div>
    </div>
  );
}
