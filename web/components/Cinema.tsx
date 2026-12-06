"use client";

import { useEffect, useRef, useState } from "react";
import { AppPreview } from "./AppPreview";
import { AjudaDemo, AJUDA_PONTOS } from "./AjudaDemo";
import { ComoFunciona } from "./ComoFunciona";
import { DownloadButton } from "./DownloadButton";
import { Icon, Logo, type NomeIcone } from "./Icon";
import { SeletorIdioma, useT } from "./Idioma";
import { Reveal } from "./Reveal";
import { useRelease } from "./useRelease";
import { APP, MODOS, PERGUNTAS, VERIFICA } from "@/lib/conteudo";
import { EM_BREVE } from "@/lib/config";
import type { Release } from "@/lib/release";

const LIGACOES = [
  { id: "como-funciona", nome: "Como funciona" },
  { id: "modos", nome: "Modos" },
  { id: "seguranca", nome: "Segurança" },
  { id: "aplicacao", nome: "A aplicação" },
  { id: "perguntas", nome: "Perguntas" },
] as const;

const PASSOS: { n: string; icone: NomeIcone; titulo: string; texto: string }[] = [
  { n: "01", icone: "scan", titulo: "Diagnóstico", texto: "Verifica espaço, energia, ativação, BitLocker e saúde do disco antes de mexer em nada." },
  { n: "02", icone: "layers", titulo: "Modo", texto: "Formatar, reinstalar ou reparar. A app recomenda o certo para o seu PC." },
  { n: "03", icone: "disc", titulo: "Imagem ISO", texto: "Descarrega a ISO oficial da Microsoft ou usa a que já tem, e confirma que serve ao processador." },
  { n: "04", icone: "shield", titulo: "Confirmação", texto: "Resume o que vai acontecer. Só altera o disco depois de confirmar." },
  { n: "05", icone: "check", titulo: "Concluído", texto: "O Windows novo arranca sozinho e a partição temporária desaparece." },
];

/** Escreve em --k (0 a 1) o progresso do scroll ao longo de um bloco alto com conteúdo "sticky". */
function useProgresso(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--k", "1");
      return;
    }
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      el.style.setProperty("--k", k.toFixed(4));
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}

function Cabeca({ rotulo, titulo, texto }: { rotulo: string; titulo: string; texto?: string }) {
  return (
    <Reveal className="cn-cab">
      <span className="cn-rot">{rotulo}</span>
      <h2>{titulo}</h2>
      {texto && <p>{texto}</p>}
    </Reveal>
  );
}

function Topo() {
  const t = useT();
  const [rolou, setRolou] = useState(false);
  useEffect(() => {
    const f = () => setRolou(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`cn-topo${rolou ? " rolou" : ""}`}>
      <a className="cn-marca" href="/" aria-label={t("Vinovim Windows Format, início")}>
        <Logo tamanho={24} />
        <b>Vinovim Windows Format</b>
      </a>
      <nav className="cn-lig" aria-label={t("Secções")}>
        {LIGACOES.map((l) => (
          <a key={l.id} href={`#${l.id}`}>
            {t(l.nome)}
          </a>
        ))}
        <a href="/ajuda">{t("Ajuda")}</a>
      </nav>
      <div className="cn-dir">
        <SeletorIdioma />
        <a className="cn-ajuda-m" href="/ajuda">
          {t("Ajuda")}
        </a>
        <span className="cn-pilula">{t("Em breve")}</span>
      </div>
    </header>
  );
}

const PETALA = "M0 0C95 -40 250 -150 240 -330C232 -440 120 -470 0 -380C-120 -470 -232 -440 -240 -330C-250 -150 -95 -40 0 0Z";
const ANGULOS = [0, 45, 90, 135, 180, 225, 270, 315];

function Flor() {
  return (
    <svg className="cn-flor" viewBox="-720 -720 1440 1440" aria-hidden="true">
      <defs>
        <linearGradient id="cn-g1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe6ff" />
          <stop offset="0.45" stopColor="#2f8cff" />
          <stop offset="1" stopColor="#0a2a9c" />
        </linearGradient>
        <linearGradient id="cn-g2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7fd0ff" />
          <stop offset="0.5" stopColor="#1456d8" />
          <stop offset="1" stopColor="#06125f" />
        </linearGradient>
        <linearGradient id="cn-g3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#8fd0ff" />
          <stop offset="1" stopColor="#2f7cff" />
        </linearGradient>
      </defs>
      <g className="cn-p1">
        {ANGULOS.map((r, i) => (
          <path key={r} transform={`rotate(${r + (i % 2 ? 22 : 0)})`} d={PETALA} fill={i % 2 ? "url(#cn-g2)" : "url(#cn-g1)"} opacity={i % 2 ? 0.8 : 0.92} />
        ))}
      </g>
      <g className="cn-p2">
        {ANGULOS.map((r) => (
          <path key={r} transform={`rotate(${r + 22}) scale(0.62)`} d={PETALA} fill="url(#cn-g3)" opacity="0.5" />
        ))}
      </g>
    </svg>
  );
}

function Acao({ release, escuro }: { release: Release | null; escuro?: boolean }) {
  const t = useT();
  if (EM_BREVE || !release) return <span className="cn-btn cn-btn-p cn-parado">{t("Em breve")}</span>;
  return <DownloadButton release={release} escuro={escuro} />;
}

export function Cinema({ release: inicial }: { release: Release | null }) {
  const t = useT();
  const release = useRelease(inicial);
  const palco = useRef<HTMLDivElement>(null);
  useProgresso(palco);

  return (
    <>
      <Topo />
      <main className="cn">
        {/* 1 · Hero */}
        <section id="inicio" className="cn-hero">
          <div className="cn-halo" aria-hidden="true" />
          <Flor />
          <div className="cn-hero-t">
            <p className="cn-rot cn-rot-c">
              <Icon nome="panel" tamanho={14} />
              {t("Só para PCs com Windows 10 e 11 · x64 e ARM64")}
            </p>
            <h1>
              {t("Formate o Windows.")}
              <br />
              <span>{t("Sem pen-drive.")}</span>
            </h1>
            <p className="cn-sub">
              {t("Em vez de copiar o instalador para um pen-drive, a app guarda-o numa pequena partição do próprio disco e diz ao Windows para arrancar por ela uma única vez.")}
            </p>
            <div className="cn-acoes">
              <Acao release={release} />
              <a className="cn-btn" href="#como-funciona">
                {t("Como funciona")}
                <Icon nome="arrowRight" tamanho={16} />
              </a>
            </div>
          </div>
          <a className="cn-desce" href="#aplicacao-demo" aria-label={t("Ver a app")}>
            <i />
          </a>
        </section>

        {/* 2 · A app, palco com scroll */}
        <div id="aplicacao-demo" ref={palco} className="cn-palco">
          <div className="cn-palco-i">
            <p className="cn-rot cn-rot-c">{t("Real, não imaginado")}</p>
            <h2 className="cn-palco-h">{t("Pare de imaginar. Veja a app.")}</h2>
            <div className="cn-janela">
              <AppPreview />
            </div>
          </div>
        </div>

        {/* 3 · Como funciona */}
        <section id="como-funciona" className="cn-s">
          <div className="cn-w">
            <Cabeca rotulo={t("Como funciona")} titulo={t("Diagnóstico. Modo. ISO. Confirmar. Concluir.")} texto={t("Do primeiro clique ao Windows novo, tudo acontece numa só app, em passos que explicam o que vai acontecer.")} />
            <ol className="cn-passos">
              {PASSOS.map((p, i) => (
                <li key={p.n} style={{ ["--i" as string]: i }}>
                  <div className="cn-p-t">
                    <b>{p.n}</b>
                    <Icon nome={p.icone} tamanho={18} />
                  </div>
                  <h3>{t(p.titulo)}</h3>
                  <p>{t(p.texto)}</p>
                </li>
              ))}
            </ol>
            <div className="cn-como">
              <ComoFunciona />
            </div>
          </div>
        </section>

        {/* 4 · Modos */}
        <section id="modos" className="cn-s">
          <div className="cn-w">
            <Cabeca rotulo={t("Os três modos")} titulo={t("Escolha o que o PC precisa.")} texto={t("Formatar do zero, reinstalar sem sair do Windows, ou só reparar. A app recomenda e explica cada um.")} />
            <div className="cn-modos">
              {MODOS.map((m, i) => (
                <Reveal key={m.nome} className={`cn-modo${i === 0 ? " rec" : ""}`} atraso={i * 0.08}>
                  <div className="cn-modo-t">
                    <span className="cn-ic">
                      <Icon nome={m.icone} tamanho={20} />
                    </span>
                    {i === 0 ? <em>{t("Recomendado")}</em> : <i>{`0${i + 1}`}</i>}
                  </div>
                  <h3>{t(m.nome)}</h3>
                  <small>{t(m.tag)}</small>
                  <p>{t(m.oQue)}</p>
                  <dl>
                    {[
                      [t("Apaga"), t(m.apaga), m.nivel[0]],
                      [t("Reinicia"), t(m.reinicia), m.nivel[1]],
                      [t("Precisa de ISO"), t(m.iso), m.nivel[2]],
                    ].map(([k, v, n]) => (
                      <div key={String(k)}>
                        <dt>{k}</dt>
                        <dd>
                          <i className={`n${n}`} aria-hidden="true" />
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="cn-ideal">
                    <b>{t("Ideal quando")}</b> {t(m.ideal)}
                  </div>
                </Reveal>
              ))}
            </div>
            <p className="cn-nota">{t("Não sabe qual escolher? A app faz o diagnóstico e recomenda o modo certo para o seu PC.")}</p>
          </div>
        </section>

        {/* 5 · Segurança e diagnóstico */}
        <section id="seguranca" className="cn-s">
          <div className="cn-w">
            <Cabeca
              rotulo={t("Segurança")}
              titulo={t("Diagnóstico primeiro, confirmação depois.")}
              texto={t("Cria um ponto de restauro, mostra um registo em tempo real e só altera o disco depois de confirmar. Há também um modo de teste que não altera nada.")}
            />
            <div className="cn-bento">
              {VERIFICA.map((v, i) => (
                <Reveal key={v.titulo} className={`cn-b cn-b${i}`} atraso={(i % 3) * 0.07}>
                  <span className="cn-ic">
                    <Icon nome={v.icone} tamanho={20} />
                  </span>
                  <h3>{t(v.titulo)}</h3>
                  <p>{t(v.texto)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* 6 · O que a app faz */}
        <section id="aplicacao" className="cn-s">
          <div className="cn-w">
            <Cabeca rotulo={t("A aplicação")} titulo={t("Tudo o que a app faz")} />
            <div className="cn-fn">
              {APP.map(([titulo, texto], i) => (
                <Reveal key={titulo} className="cn-f" atraso={(i % 4) * 0.06}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{t(titulo)}</h3>
                  <p>{t(texto)}</p>
                </Reveal>
              ))}
            </div>
            <div className="cn-fita" aria-hidden="true">
              <div>
                {[0, 1].map((k) => (
                  <ul key={k}>
                    {["Windows 10", "Windows 11", "x64", "ARM64", "UEFI", "BIOS Legacy", "ISO oficial", "Sem pen-drive", "Sem BIOS", "BitLocker"].map((x) => (
                      <li key={x}>{t(x)}</li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7 · Ajuda inteligente */}
        <section id="ajuda" className="cn-s">
          <div className="cn-w">
            <Reveal className="cn-ajuda">
              <div className="cn-aj-l">
                <span className="cn-rot">{t("Ajuda inteligente")}</span>
                <h2>{t("Dúvidas? Pergunte ao assistente.")}</h2>
                <p>{t("Escreva ou fale. O assistente responde com base nos guias da app, sem IA externa, e diz o que fazer em cada problema.")}</p>
                <ul>
                  {AJUDA_PONTOS.map((p) => (
                    <li key={p.titulo}>
                      <span className="cn-ic">
                        <Icon nome={p.icone} tamanho={18} />
                      </span>
                      <div>
                        <b>{t(p.titulo)}</b>
                        <small>{t(p.texto)}</small>
                      </div>
                    </li>
                  ))}
                </ul>
                <a className="cn-btn" href="/ajuda">
                  {t("Abrir a Ajuda")}
                  <Icon nome="arrowRight" tamanho={16} />
                </a>
              </div>
              <div className="cn-aj-r">
                <AjudaDemo />
              </div>
            </Reveal>
          </div>
        </section>

        {/* 8 · Disponibilidade */}
        <section id="download" className="cn-s">
          <div className="cn-w">
            <Reveal className="cn-cta">
              <Logo tamanho={44} />
              <h2>{EM_BREVE ? t("Em breve.") : t("Descarregar")}</h2>
              <p>
                {EM_BREVE
                  ? t("Estamos a acabar os últimos detalhes. A primeira versão pública chega muito em breve.")
                  : t("Menos de 60 MB, sem pen-drive.")}
              </p>
              <Acao release={release} escuro />
              <small>{t("Windows 10 e 11 · x64 e ARM64 · Gratuito")}</small>
            </Reveal>
          </div>
        </section>

        {/* 9 · Perguntas */}
        <section id="perguntas" className="cn-s">
          <div className="cn-w cn-faq-w">
            <div className="cn-faq-l">
              <Cabeca rotulo={t("Perguntas")} titulo={t("Respostas antes de formatar.")} texto={t("Não encontrou a resposta? Pergunte ao assistente, em Ajuda.")} />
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
      </main>

      <footer className="cn-rodape">
        <div className="cn-w cn-rod">
          <div className="cn-rod-m">
            <a className="cn-marca" href="/">
              <Logo tamanho={28} />
              <b>Vinovim Windows Format</b>
            </a>
            <p>{t("Formate o Windows. Sem pen-drive.")}</p>
          </div>
          <nav aria-label={t("Rodapé")}>
            <b>{t("Produto")}</b>
            {LIGACOES.slice(0, 3).map((l) => (
              <a key={l.id} href={`#${l.id}`}>
                {t(l.nome)}
              </a>
            ))}
          </nav>
          <nav aria-label={t("Ajuda")}>
            <b>{t("Ajuda")}</b>
            <a href="/ajuda">{t("Assistente")}</a>
            <a href="/ajuda#guias">{t("Guias passo a passo")}</a>
            <a href="#perguntas">{t("Perguntas")}</a>
          </nav>
          <div className="cn-rod-i">
            <SeletorIdioma />
          </div>
        </div>
        <div className="cn-w cn-rod-b">
          <span>© 2026 Vinovim</span>
          <span>{t("Windows é marca da Microsoft. Projeto independente.")}</span>
        </div>
      </footer>
    </>
  );
}
