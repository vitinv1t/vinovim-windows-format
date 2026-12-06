"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AppTeste } from "./AppTeste";
import { ComoFunciona } from "./ComoFunciona";
import { DownloadButton } from "./DownloadButton";
import { Icon, Logo, type NomeIcone } from "./Icon";
import { SeletorIdioma, useIdioma, useT } from "./Idioma";
import { Reveal } from "./Reveal";
import { useRelease } from "./useRelease";
import { JanelaWin, MiniConf, MiniDiag, MiniIso, MiniModo, Palavras, Papel, Rotulo, useEcraCheio, useProgresso } from "./CinemaUI";
import { APP, PERGUNTAS, VERIFICA } from "@/lib/conteudo";
import { procurar, SEM_RESPOSTA } from "@/lib/ajudaBase";
import { EM_BREVE } from "@/lib/config";
import type { Release } from "@/lib/release";

const LIGACOES = [
  { id: "inicio", nome: "Início" },
  { id: "funcionalidades", nome: "Funcionalidades" },
  { id: "como-funciona", nome: "Como funciona" },
  { id: "ajuda", nome: "Ajuda" },
  { id: "perguntas", nome: "Perguntas" },
] as const;

const FLUXO: { n: string; icone: NomeIcone; titulo: string; texto: string }[] = [
  { n: "01", icone: "scan", titulo: "Diagnóstico", texto: "Verifica espaço, energia, ativação, BitLocker e saúde do disco antes de mexer em nada." },
  { n: "02", icone: "layers", titulo: "Modo", texto: "Formatar, reinstalar ou reparar. A app recomenda o certo para o seu PC." },
  { n: "03", icone: "disc", titulo: "Imagem ISO", texto: "Descarrega a ISO oficial da Microsoft ou usa a que já tem, e confirma que serve ao processador." },
  { n: "04", icone: "shield", titulo: "Confirmação", texto: "Resume o que vai acontecer. Só altera o disco depois de confirmar." },
  { n: "05", icone: "check", titulo: "Concluído", texto: "O Windows novo arranca sozinho e a partição temporária desaparece." },
];

const CASOS = ["PC lento", "Vender o PC", "Windows corrompido", "Repor este PC falha", "Sem pen-drive", "Reinstalar o Windows", "Ecrã azul", "Arranque lento", "Disco cheio", "Trocar de disco", "Sem BIOS", "Windows 10 e 11"];
const ICONES_CASOS: NomeIcone[] = ["activity", "power", "wrench", "rotate", "hardDrive", "disc", "alert", "battery", "hardDrive", "cpu", "terminal", "layers"];

/* ───────── topo ───────── */
export function Topo({ release = null }: { release?: Release | null }) {
  const t = useT();
  const [rolou, setRolou] = useState(false);
  const [ativa, setAtiva] = useState("inicio");
  useEffect(() => {
    const f = () => setRolou(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    if (window.location.pathname.startsWith("/ajuda")) {
      setAtiva("ajuda");
      return () => window.removeEventListener("scroll", f);
    }
    const els = LIGACOES.map((l) => document.getElementById(l.id)).filter((e): e is HTMLElement => !!e);
    const obs = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setAtiva(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((e) => obs.observe(e));
    return () => {
      window.removeEventListener("scroll", f);
      obs.disconnect();
    };
  }, []);
  return (
    <header className={`cn-topo${rolou ? " rolou" : ""}`}>
      <a className="cn-marca" href="/" aria-label={t("Vinovim Windows Format, início")}>
        <Logo tamanho={26} />
        <b>Vinovim</b>
      </a>
      <nav className="cn-lig" aria-label={t("Secções")}>
        {LIGACOES.map((l) => (
          <a key={l.id} href={l.id === "ajuda" ? "/ajuda" : `/#${l.id}`} className={ativa === l.id ? "on" : ""}>
            {t(l.nome)}
          </a>
        ))}
      </nav>
      <div className="cn-dir">
        <SeletorIdioma />
        <a className="cn-ajuda-m" href="/ajuda">
          {t("Ajuda")}
        </a>
        <PilulaAcao release={release} />
      </div>
    </header>
  );
}

function PilulaAcao({ release, grande = false, escuro = false }: { release: Release | null; grande?: boolean; escuro?: boolean }) {
  const t = useT();
  if (!EM_BREVE && release) return <DownloadButton release={release} escuro={escuro} />;
  return (
    <span className={`cn-pil${grande ? " g" : ""}${escuro ? " e" : ""}`}>
      <i>
        <Logo tamanho={grande ? 16 : 13} />
      </i>
      {t("Em breve")}
    </span>
  );
}

/* ───────── hero ───────── */
function Hero({ release }: { release: Release | null }) {
  const t = useT();
  const raiz = useRef<HTMLElement>(null);
  const [entrou, setEntrou] = useState(false);
  const [fora, setFora] = useState(false);
  useProgresso(raiz as React.RefObject<HTMLElement>, (k) => setFora(k > 0.14));
  useEffect(() => {
    const repetir = () => {
      setEntrou(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setEntrou(true)));
    };
    window.addEventListener("vinovim-topo", repetir);
    return () => window.removeEventListener("vinovim-topo", repetir);
  }, []);
  useEffect(() => {
    const id = requestAnimationFrame(() => setEntrou(true));
    const el = raiz.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return () => cancelAnimationFrame(id);
    const mover = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3));
      el.style.setProperty("--my", (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
    };
    el.addEventListener("pointermove", mover);
    return () => {
      cancelAnimationFrame(id);
      el.removeEventListener("pointermove", mover);
    };
  }, []);
  return (
    <section id="inicio" ref={raiz} className={`cn-hero cn-ab${entrou ? " entrou" : ""}`}>
     <div className="cn-ab-i">
      <div className={`cn-hero-t${fora ? " fora" : ""}`}>
        <Rotulo icone="panel">{t("Feito para Windows")}</Rotulo>
        <h1>
          <span>{t("Formate o Windows")}</span> <span>{t("sem pen-drive.")}</span>
        </h1>
        <p>{t("Uma forma mais simples de formatar, reinstalar e reparar o Windows, e de saber o que vai acontecer antes de acontecer.")}</p>
        <PilulaAcao release={release} grande />
        <small>{t("Só para PCs com Windows 10 e 11 · x64 e ARM64")}</small>
      </div>
      <div className="cn-hero-f" aria-hidden="true">
        <div className="cn-stage">
          <div className="cn-halo" />
          <div className="cn-gj">
            <AppTeste />
            <div className="cn-ov cn-ov-b">
              <Papel className="fundo" />
              <div className="cn-ov-p">
                <JanelaWin titulo="Vinovim" className="ovj">
                  <MiniModo ativo={1} />
                </JanelaWin>
                <JanelaWin titulo="Vinovim" className="ovj">
                  <MiniIso pct={78} />
                </JanelaWin>
              </div>
            </div>
            <div className="cn-ov cn-ov-c">
              <Papel className="fundo" />
              <div className="cn-ov-p tres">
                <JanelaWin titulo="Vinovim" className="ovj">
                  <MiniModo ativo={0} />
                </JanelaWin>
                <JanelaWin titulo="Vinovim Windows Format" className="ovj">
                  <MiniDiag ate={6} grande />
                </JanelaWin>
                <JanelaWin titulo="Vinovim" className="ovj">
                  <MiniConf />
                </JanelaWin>
              </div>
              <div className="cn-tarefas">
                <i className="w" />
                <i />
                <i />
                <i />
                <span>PT</span>
              </div>
            </div>
          </div>
          <div className="cn-cards">
            <div className="ct ct-b">
              <JanelaWin titulo="Vinovim Windows Format">
                <MiniDiag ate={6} grande />
              </JanelaWin>
            </div>
            <div className="ct ct-d">
              <JanelaWin titulo="Vinovim">
                <MiniConf />
              </JanelaWin>
            </div>
            <div className="ct ct-c">
              <JanelaWin titulo="Vinovim">
                <MiniIso pct={64} />
              </JanelaWin>
            </div>
          </div>
        </div>
      </div>
      <div className="cn-ab-hs">
        <h2 className="cn-ab-h a">{t("O que vai acontecer deve ver-se antes de acontecer.")}</h2>
        <h2 className="cn-ab-h b">{t("Pare de imaginar. Veja a app.")}</h2>
        <h2 className="cn-ab-h c">{t("Feito por quem se fartou de formatar às cegas.")}</h2>
      </div>
     </div>
    </section>
  );
}

/* ───────── funcionalidade A: diagnóstico com visto a acender no scroll ───────── */
function LinhaDiag() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useProgresso(ref, (k) => setN(Math.min(6, Math.floor(k * 7.4))));
  return (
    <div ref={ref} className="cn-lin" id="funcionalidades">
      <div className="cn-lin-i cn-w">
        <div className="cn-lin-t">
          <Rotulo icone="activity" cor="azul">{t("Diagnóstico real")}</Rotulo>
          <Palavras texto={t("Veja o estado do PC antes de tocar em nada.")} />
          <p>{t("Espaço, energia, ativação, BitLocker e saúde do disco são verificados primeiro. Se algo não estiver bem, a app avisa e explica o que fazer.")}</p>
          <a className="cn-btn" href="#como-funciona">
            {t("Ver como funciona")}
            <Icon nome="arrowRight" tamanho={16} />
          </a>
        </div>
        <div className="cn-lin-v">
          <JanelaWin titulo="Vinovim Windows Format" className="jw-g">
            <MiniDiag ate={n} grande />
          </JanelaWin>
        </div>
      </div>
    </div>
  );
}

/* ───────── ISO ───────── */
function LinhaIso() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  useProgresso(ref);
  return (
    <div ref={ref} className="cn-iso">
      <div className="cn-iso-i">
        <div className="cn-cab c">
          <Rotulo icone="disc" cor="ambar">{t("ISO oficial")}</Rotulo>
          <Palavras texto={t("Qualquer ISO oficial vira um instalador.")} />
          <p>{t("Descarregue a ISO da Microsoft dentro da app, ou arraste a que já tem. A app confirma que serve ao seu processador.")}</p>
          <ul className="cn-linhas">
            <li><Icon nome="download" tamanho={14} />{t("Descarregue a ISO oficial dentro da app")}</li>
            <li><Icon nome="upload" tamanho={14} />{t("Arraste, escolha ou cole uma ISO que já tenha")}</li>
            <li><Icon nome="cpu" tamanho={14} />{t("Confirma a arquitetura x64 ou ARM64")}</li>
          </ul>
        </div>
        <div className="cn-quadro" aria-hidden="true">
          <Papel className="fundo" />
          <JanelaWin titulo="Vinovim Windows Format" className="jw-m">
            <MiniIso pct={78} />
          </JanelaWin>
        </div>
      </div>
    </div>
  );
}

/* ───────── comparação com puxador ───────── */
function Comparar() {
  const t = useT();
  const [c, setC] = useState(52);
  const caixa = useRef<HTMLDivElement>(null);
  const arrastar = (e: React.PointerEvent) => {
    const el = caixa.current;
    if (!el) return;
    const mover = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      setC(Math.min(96, Math.max(4, ((ev.clientX - r.left) / r.width) * 100)));
    };
    mover(e.nativeEvent);
    const parar = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", parar);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", parar);
  };
  const velho = ["Descarregar uma ferramenta de criação", "Encontrar um pen-drive vazio", "Gravar a ISO no pen-drive", "Entrar na BIOS e mudar o arranque", "Instalar o Windows"];
  const novo = ["Diagnóstico", "Modo", "Imagem ISO", "Confirmação"];
  return (
    <section className="cn-s">
      <div className="cn-w">
        <Reveal className="cn-cab">
          <Rotulo icone="layers" cor="verde">{t("Com pen-drive vs com o Vinovim")}</Rotulo>
          <Palavras texto={t("Menos passos. Nenhum pen-drive.")} />
        </Reveal>
        <Reveal className="cn-comp" atraso={0.05}>
          <div ref={caixa} className="cn-comp-c" style={{ ["--c" as string]: `${c}%` } as CSSProperties} onPointerDown={arrastar}>
            <div className="cn-comp-n">
              <span className="cn-etq r">{t("Com o Vinovim")}</span>
              <ol>
                {novo.map((x, i) => (
                  <li key={x}>
                    <b>{i + 1}</b>
                    {t(x)}
                  </li>
                ))}
              </ol>
              <p>{t("A app trata do resto, sem pen-drive e sem BIOS.")}</p>
            </div>
            <div className="cn-comp-v">
              <span className="cn-etq">{t("Com pen-drive")}</span>
              <ol>
                {velho.map((x, i) => (
                  <li key={x}>
                    <b>{i + 1}</b>
                    {t(x)}
                  </li>
                ))}
              </ol>
            </div>
            <div className="cn-puxa" aria-hidden="true">
              <i>
                <Icon nome="arrowRight" tamanho={14} />
              </i>
            </div>
            <input
              className="cn-range"
              type="range"
              min={4}
              max={96}
              value={Math.round(c)}
              onChange={(e) => setC(Number(e.target.value))}
              aria-label={t("Comparar com pen-drive e com o Vinovim")}
              onPointerDown={(e) => e.stopPropagation()}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────── experimente a app: janela jogável com controlos, como no vídeo ───────── */
function Jogo() {
  const t = useT();
  const [tam, setTam] = useState(1);
  const [raio, setRaio] = useState(18);
  const [sombra, setSombra] = useState(60);
  const [cheio, setCheio] = useEcraCheio();
  const larg = ["600px", "880px", "1080px"][tam];
  return (
    <section className="cn-s" id="experimente">
      <div className="cn-w">
        <div className="cn-cab-d">
          <div className="cn-cab">
            <Rotulo icone="sliders" cor="azul">{t("Experimente a app")}</Rotulo>
            <Palavras texto={t("Teste a app aqui mesmo.")} />
          </div>
          <p>{t("É uma versão de demonstração da janela real: avance pelos 4 passos, escolha o modo, descarregue a ISO e confirme. Nada é alterado no seu PC.")}</p>
        </div>
        <Reveal className="cn-jogo">
          <div className="cn-jogo-p" style={{ ["--r" as string]: `${raio}px`, ["--s" as string]: sombra / 100, ["--l" as string]: larg } as CSSProperties}>
            <Papel className="fundo" />
            <div className="cn-jogo-j">
              <AppTeste compacto={tam === 0} />
            </div>
            <button type="button" className="cn-tela" onClick={() => setCheio(true)}>
              <Icon nome="panel" tamanho={15} />
              {t("Ver em ecrã inteiro")}
            </button>
          </div>
          <div className="cn-ctrl">
            <label>
              <span>
                <Icon nome="layers" tamanho={14} />
                {t("Arredondamento")}
                <b>{raio} px</b>
              </span>
              <input type="range" min={0} max={28} value={raio} onChange={(e) => setRaio(Number(e.target.value))} />
            </label>
            <label>
              <span>
                <Icon nome="sliders" tamanho={14} />
                {t("Sombra da janela")}
                <b>{sombra}%</b>
              </span>
              <input type="range" min={0} max={100} value={sombra} onChange={(e) => setSombra(Number(e.target.value))} />
            </label>
            <div className="seg-w">
              <span>
                <Icon nome="panel" tamanho={14} />
                {t("Tamanho da janela")}
              </span>
              <div role="tablist" className="seg">
                {["Compacta", "Normal", "Larga"].map((x, i) => (
                  <button key={x} role="tab" aria-selected={i === tam} className={i === tam ? "on" : ""} onClick={() => setTam(i)}>
                    {t(x)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="cn-pilnota">
            <Icon nome="check" tamanho={13} />
            {t("O tamanho, o arredondamento e a sombra são só para brincar. A app real tem estes 4 passos.")}
          </p>
        </Reveal>
      </div>
      {cheio && (
        <div className="cn-sobre" role="dialog" aria-modal="true" aria-label={t("Ver em ecrã inteiro")} onClick={() => setCheio(false)}>
          <button type="button" className="cn-fechar" aria-label={t("Fechar")} onClick={() => setCheio(false)} autoFocus>
            <Icon nome="plus" tamanho={18} />
          </button>
          <div className="cn-sobre-j" onClick={(e) => e.stopPropagation()}>
            <AppTeste />
          </div>
          <p>
            <kbd>Esc</kbd> {t("para sair")}
          </p>
        </div>
      )}
    </section>
  );
}

/* ───────── fluxo horizontal preso ao scroll ───────── */
function Fluxo() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const pista = useRef<HTMLOListElement>(null);
  const [ativo, setAtivo] = useState(0);
  useProgresso(ref, (k) => {
    const p = pista.current;
    if (p) {
      const vw = p.parentElement!.clientWidth;
      const max = Math.max(0, p.scrollWidth - vw);
      const dx = k * max;
      p.style.transform = `translate3d(${-dx.toFixed(1)}px,0,0)`;
      const li = Array.from(p.children) as HTMLElement[];
      const foco = vw * (0.22 + 0.58 * k);
      let melhor = 0;
      let dist = Infinity;
      li.forEach((c, i) => {
        const d = Math.abs(c.offsetLeft - dx + c.offsetWidth / 2 - foco);
        if (d < dist) { dist = d; melhor = i; }
      });
      setAtivo(melhor);
    }
  });
  const visuais = [<MiniDiag key="d" ate={4} />, <MiniModo key="m" ativo={ativo === 1 ? 0 : 0} />, <MiniIso key="i" pct={82} />, <MiniConf key="c" />, <div key="o" className="ok-g"><Icon nome="check" tamanho={40} /><b>{t("Concluído")}</b></div>];
  return (
    <div id="como-funciona" ref={ref} className="cn-fluxo">
      <div className="cn-fluxo-i">
        <div className="cn-w cn-cab-d">
          <div className="cn-cab">
            <Rotulo icone="rotate" cor="ambar">{t("Como funciona")}</Rotulo>
            <h2>{t("Diagnóstico. Modo. ISO. Confirmar. Concluir.")}</h2>
          </div>
          <p>{t("Do primeiro clique ao Windows novo, tudo acontece numa só app. Continue a deslizar para percorrer os passos.")}</p>
        </div>
        <div className="cn-pista-c">
          <ol ref={pista} className="cn-pista">
            {FLUXO.map((p, i) => (
              <li key={p.n} className={i === ativo ? "on" : ""}>
                <div className="cn-f-t">
                  <b>{p.n}</b>
                  <Icon nome={p.icone} tamanho={18} />
                </div>
                <div className="cn-f-v" aria-hidden="true">{visuais[i]}</div>
                <h3>{t(p.titulo)}</h3>
                <p>{t(p.texto)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="cn-fluxo-p" aria-hidden="true">
          {FLUXO.map((p, i) => (
            <i key={p.n} className={i <= ativo ? "on" : ""} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────── explicação visual do disco ───────── */
function Disco() {
  const t = useT();
  return (
    <section className="cn-s cn-disco">
      <div className="cn-w">
        <Reveal className="cn-cab">
          <Rotulo icone="hardDrive" cor="ciano">{t("Por baixo do capô")}</Rotulo>
          <Palavras texto={t("O pen-drive passa a ser uma partição.")} />
          <p>{t("Em vez de copiar o instalador para um pen-drive, a app guarda-o numa pequena partição do próprio disco e diz ao Windows para arrancar por ela uma única vez.")}</p>
        </Reveal>
        <div className="cn-como">
          <ComoFunciona />
        </div>
      </div>
    </section>
  );
}

/* ───────── bento ───────── */
function Bento() {
  const t = useT();
  const cores = ["#4cc2ff", "#ff7a59", "#4ade80", "#fbbf24", "#c084fc", "#38bdf8"];
  return (
    <section className="cn-s">
      <div className="cn-w">
        <Reveal className="cn-cab">
          <Rotulo icone="shield" cor="verde">{t("Segurança")}</Rotulo>
          <Palavras texto={t("Diagnóstico primeiro, confirmação depois.")} />
          <p>{t("Cria um ponto de restauro, mostra um registo em tempo real e só altera o disco depois de confirmar. Há também um modo de teste que não altera nada.")}</p>
        </Reveal>
        <div className="cn-bento">
          {VERIFICA.map((v, i) => (
            <Reveal key={v.titulo} className={`cn-b cn-b${i}`} atraso={(i % 3) * 0.07}>
              <span className="cn-k" style={{ color: cores[i] }}>
                {String(i + 1).padStart(2, "0")} <i style={{ background: cores[i] }} />
              </span>
              <h3>{t(v.titulo)}</h3>
              <p>{t(v.texto)}</p>
              <span className="cn-ic g" style={{ ["--c" as string]: cores[i] } as CSSProperties}>
                <Icon nome={v.icone} tamanho={26} />
              </span>
            </Reveal>
          ))}
        </div>
        <div className="cn-fn">
          {APP.map(([titulo, texto], i) => (
            <Reveal key={titulo} className="cn-f" atraso={(i % 4) * 0.06}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{t(titulo)}</h3>
              <p>{t(texto)}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── assistente a sério, com a mesma base da página de Ajuda ───────── */
function AjudaViva() {
  const t = useT();
  const { idioma } = useIdioma();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<{ q: string; txt: string } | null>(null);
  const sug = ["Como formato sem pen-drive?", "O que faço com os drivers depois de formatar?", "Que proteções tem antes de formatar?"];
  const perguntar = (texto: string) => {
    const pergunta = texto.trim();
    if (!pergunta) return;
    const r = procurar(pergunta);
    setRes({ q: pergunta, txt: r.item ? r.item.r.map((x) => x[idioma]).join("\n\n") : SEM_RESPOSTA[idioma] });
    setQ("");
  };
  return (
    <section id="ajuda" className="cn-s">
      <div className="cn-w">
        <div className="cn-cab-d">
          <div className="cn-cab">
            <Rotulo icone="terminal" cor="rosa">{t("Ajuda inteligente")}</Rotulo>
            <Palavras texto={t("Pergunte. Receba a resposta.")} />
          </div>
          <p>{t("Escreva uma pergunta e veja a resposta, tal como na página de Ajuda. Tudo corre no seu browser, sem IA externa.")}</p>
        </div>
        <Reveal className="cn-chat-q">
          <Papel className="fundo" />
          <JanelaWin titulo={t("Assistente Vinovim")} className="jw-chat">
            <div className="cn-chat">
              <div className="cn-msgs" aria-live="polite">
                <div className="bot">
                  <i>V</i>
                  <p>{t("Olá! Sou o assistente da app. Pergunte o que quiser sobre o Vinovim Windows Format.")}</p>
                </div>
                {res && (
                  <>
                    <div className="user">{res.q}</div>
                    <div className="bot">
                      <i>V</i>
                      <p>{res.txt}</p>
                    </div>
                  </>
                )}
              </div>
              <div className="cn-sugs">
                {sug.map((s) => (
                  <button key={s} type="button" onClick={() => perguntar(t(s))}>
                    {t(s)}
                  </button>
                ))}
              </div>
              <form
                className="cn-in"
                onSubmit={(e) => {
                  e.preventDefault();
                  perguntar(q);
                }}
              >
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Pergunte sobre a Vinovim Windows Format")} aria-label={t("Pergunte sobre a Vinovim Windows Format")} />
                <button type="submit" aria-label={t("Enviar")}>
                  <Icon nome="arrowRight" tamanho={16} />
                </button>
              </form>
            </div>
          </JanelaWin>
        </Reveal>
        <p className="cn-dica">
          <Icon nome="sliders" tamanho={13} /> {t("Experimente: escreva uma pergunta ou toque numa sugestão.")}
          <a className="cn-btn" href="/ajuda">
            {t("Abrir a Ajuda")}
            <Icon nome="arrowRight" tamanho={16} />
          </a>
        </p>
      </div>
    </section>
  );
}

/* ───────── versões ───────── */
function Versoes({ release }: { release: Release | null }) {
  const t = useT();
  const planos = [
    { nome: "Windows x64", sub: "Intel e AMD", itens: ["Windows 10 e 11", "Formatar, reinstalar e reparar", "ISO oficial dentro da app", "Cópia de segurança de drivers e Wi-Fi"], dest: false },
    { nome: "Windows ARM64", sub: "Snapdragon e outros ARM", itens: ["Windows 11 ARM", "Formatar, reinstalar e reparar", "ISO oficial dentro da app", "Cópia de segurança de drivers e Wi-Fi"], dest: true },
  ];
  return (
    <section className="cn-s">
      <div className="cn-w">
        <Reveal className="cn-cab c">
          <Rotulo icone="download" cor="azul">{t("Disponibilidade")}</Rotulo>
          <Palavras texto={t("Escolha a versão do seu PC.")} />
          <p>{EM_BREVE ? t("Estamos a acabar os últimos detalhes. A primeira versão pública chega muito em breve.") : t("Menos de 60 MB, sem pen-drive.")}</p>
        </Reveal>
        <div className="cn-planos">
          {planos.map((p, i) => (
            <Reveal key={p.nome} className={`cn-plano${p.dest ? " d" : ""}`} atraso={i * 0.1}>
              <h3>{t(p.nome)}</h3>
              <small>{t(p.sub)}</small>
              <ul>
                {p.itens.map((x) => (
                  <li key={x}>
                    <Icon nome="check" tamanho={14} />
                    {t(x)}
                  </li>
                ))}
              </ul>
              <PilulaAcao release={release} grande escuro={p.dest} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── fita ───────── */
function Fita() {
  const t = useT();
  return (
    <section className="cn-s cn-fita-s">
      <div className="cn-w">
        <div className="cn-cab-d">
          <div className="cn-cab">
            <Rotulo icone="activity" cor="ciano">{t("Para cada caso")}</Rotulo>
            <Palavras texto={t("Onde o Windows precisa de ajuda, o Vinovim serve.")} />
          </div>
          <p>{t("De um PC lento a um Repor este PC que falha, a mesma app trata de tudo, em português e noutros três idiomas.")}</p>
        </div>
      </div>
      <div className="cn-fitas" aria-hidden="true">
        {[0, 1].map((linha) => (
          <div key={linha} className={`fita-l l${linha}`}>
            {[0, 1].map((k) => (
              <ul key={k}>
                {(linha ? [...CASOS].reverse() : CASOS).map((c, i) => (
                  <li key={c}>
                    <Icon nome={ICONES_CASOS[(i + linha * 3) % ICONES_CASOS.length]} tamanho={14} />
                    {t(c)}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────── perguntas ───────── */
function Perguntas() {
  const t = useT();
  return (
    <section id="perguntas" className="cn-s">
      <div className="cn-w cn-faq-w">
        <div className="cn-faq-l">
          <Reveal className="cn-cab">
            <Rotulo icone="alert" cor="ambar">{t("Perguntas frequentes")}</Rotulo>
            <Palavras texto={t("Boas perguntas, respondidas antes de formatar.")} />
          </Reveal>
          <a className="cn-btn" href="/ajuda">
            {t("Falar com o assistente")}
            <Icon nome="arrowRight" tamanho={16} />
          </a>
        </div>
        <div className="cn-faq">
          {PERGUNTAS.map(([p, r]) => (
            <details key={p}>
              <summary>
                {t(p)}
                <Icon nome="plus" tamanho={18} />
              </summary>
              <p>{t(r)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── rodapé ───────── */
export function RodapeCinema({ release = null }: { release?: Release | null }) {
  const t = useT();
  return (
    <footer className="cn-rodape">
      <div className="cn-w">
        <div className="cn-rod-c">
          <div className="cn-rod-l">
            <a className="cn-marca" href="/">
              <Logo tamanho={30} />
              <b>Vinovim</b>
            </a>
            <h2>
              {t("Formate o Windows")}
              <br />
              <span>{t("sem pen-drive.")}</span>
            </h2>
            <div className="cn-rod-a">
              <PilulaAcao release={release} grande />
              <span className="cn-chip">
                <Icon nome="panel" tamanho={13} />
                {t("Feito para Windows")}
              </span>
            </div>
          </div>
          <nav aria-label={t("Produto")}>
            <b>{t("Produto")}</b>
            <a href="/#funcionalidades">{t("Funcionalidades")}</a>
            <a href="/#como-funciona">{t("Como funciona")}</a>
            <a href="/#perguntas">{t("Perguntas")}</a>
          </nav>
          <nav aria-label={t("Ajuda")}>
            <b>{t("Ajuda")}</b>
            <a href="/ajuda">{t("Assistente")}</a>
            <a href="/ajuda#guias">{t("Guias passo a passo")}</a>
            <a href="/ajuda">{t("Perguntas")}</a>
          </nav>
          <nav aria-label={t("Feito por")}>
            <b>{t("Feito por")}</b>
            <span>{t("Um projeto Vinovim")}</span>
            <SeletorIdioma />
          </nav>
          <div className="cn-rod-b">
            <span>© 2026 Vinovim</span>
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                const l = (window as unknown as { __lenis?: { scrollTo: (n: number, o: { immediate: boolean; force: boolean }) => void } }).__lenis;
                if (l) l.scrollTo(0, { immediate: true, force: true });
                else window.scrollTo(0, 0);
                history.replaceState(null, "", window.location.pathname);
                window.dispatchEvent(new Event("vinovim-topo"));
              }}
            >
              {t("Voltar ao topo")}
              <i>
                <Icon nome="arrowRight" tamanho={13} />
              </i>
            </a>
          </div>
        </div>
        <div className="cn-notas">
          <div>
            <span className="cn-ic">
              <Icon nome="shield" tamanho={18} />
            </span>
            <h3>{t("Permissões")}</h3>
            <p>{t("A app pede administrador porque mexe em partições e no arranque. Só o faz depois de si e nunca envia dados do seu PC.")}</p>
          </div>
          <div>
            <span className="cn-ic">
              <Icon nome="fileCheck" tamanho={18} />
            </span>
            <h3>{t("Marcas")}</h3>
            <p>{t("Windows é marca da Microsoft. Projeto independente.")}</p>
          </div>
          <div>
            <span className="cn-ic">
              <Icon nome="check" tamanho={18} />
            </span>
            <h3>{t("Gratuito")}</h3>
            <p>{t("Sem subscrição, sem anúncios e sem contas. A ISO é a oficial da Microsoft.")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Cinema({ release: inicial }: { release: Release | null }) {
  const release = useRelease(inicial);
  return (
    <>
      <Topo release={release} />
      <main className="cn">
        <Hero release={release} />
        <LinhaDiag />
        <LinhaIso />
        <Comparar />
        <Jogo />
        <Fluxo />
        <Disco />
        <Bento />
        <AjudaViva />
        <Versoes release={release} />
        <Fita />
        <Perguntas />
      </main>
      <RodapeCinema release={release} />
    </>
  );
}
