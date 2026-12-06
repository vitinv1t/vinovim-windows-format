"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Icon, Logo } from "./Icon";
import { useT } from "./Idioma";

/** Progresso do scroll ao longo de um bloco alto com conteúdo "sticky": escreve --k (0 a 1) e avisa quem quiser o valor. */
export function useProgresso(ref: RefObject<HTMLElement | null>, aoMudar?: (k: number) => void) {
  const cb = useRef(aoMudar);
  cb.current = aoMudar;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--k", "1");
      cb.current?.(1);
      return;
    }
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      el.style.setProperty("--k", k.toFixed(4));
      cb.current?.(k);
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

/** Escreve --w (0 a 1) à medida que o elemento sobe pelo ecrã: usado para acender um título palavra a palavra. */
export function useAcender(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--w", "1");
      return;
    }
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const w = Math.min(1, Math.max(0, (window.innerHeight * 0.92 - r.top) / (window.innerHeight * 0.5)));
      el.style.setProperty("--w", w.toFixed(3));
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

/** Título cujas palavras acendem com o scroll. */
export function Palavras({ texto, tag = "h2", className = "" }: { texto: string; tag?: "h1" | "h2" | "h3"; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useAcender(ref);
  const ps = texto.split(" ");
  const Tag = tag as "h2";
  return (
    <Tag ref={ref as RefObject<HTMLHeadingElement>} className={`cn-pal ${className}`} style={{ ["--n" as string]: ps.length } as CSSProperties} aria-label={texto}>
      {ps.map((p, i) => (
        <span key={i} aria-hidden="true" style={{ ["--i" as string]: i } as CSSProperties}>
          {p}{" "}
        </span>
      ))}
    </Tag>
  );
}

/** Texto pequeno colorido com ícone, como nas secções do vídeo. */
export function Rotulo({ cor = "azul", icone, children }: { cor?: "azul" | "ciano" | "verde" | "ambar" | "rosa"; icone?: Parameters<typeof Icon>[0]["nome"]; children: ReactNode }) {
  return (
    <span className={`cn-rot r-${cor}`}>
      {icone && <Icon nome={icone} tamanho={14} />}
      {children}
    </span>
  );
}

/** Janela estilo Windows 11 com barra de título e três controlos à direita. */
export function JanelaWin({ titulo, children, className = "", style }: { titulo?: string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`jw ${className}`} style={style}>
      <div className="jw-b">
        <Logo tamanho={13} />
        <span>{titulo}</span>
        <i aria-hidden="true">
          <b />
          <b className="q" />
          <b className="x" />
        </i>
      </div>
      <div className="jw-c">{children}</div>
    </div>
  );
}

const VERIF = [
  ["Permissão de administrador", "Ativa"],
  ["Espaço em disco", "86,4 GB livres"],
  ["Energia", "Ligado à corrente"],
  ["Ativação do Windows", "Licença digital"],
  ["Saúde do disco", "Sem falhas"],
  ["BitLocker", "Desativado"],
] as const;

export function MiniDiag({ ate = 6, grande = false }: { ate?: number; grande?: boolean }) {
  const t = useT();
  return (
    <div className={`md${grande ? " g" : ""}`}>
      <small>{t("Passo 1 de 4")}</small>
      <h4>{t("Diagnóstico do sistema")}</h4>
      <ul>
        {VERIF.slice(0, grande ? 6 : 4).map(([a, b], i) => (
          <li key={a} className={i < ate ? "ok" : ""}>
            <span className="ck">
              <Icon nome="check" tamanho={12} />
            </span>
            <em>{t(a)}</em>
            <b>{t(b)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MiniModo({ ativo = 0 }: { ativo?: number }) {
  const t = useT();
  return (
    <div className="mm">
      <small>{t("Passo 2 de 4")}</small>
      <h4>{t("Escolha o modo")}</h4>
      {["Formatação limpa", "Reinstalação direta", "Reparar o sistema"].map((m, i) => (
        <div key={m} className={`mm-i${i === ativo ? " on" : ""}`}>
          <i />
          {t(m)}
        </div>
      ))}
    </div>
  );
}

export function MiniIso({ pct = 62 }: { pct?: number }) {
  const t = useT();
  return (
    <div className="mi">
      <small>{t("Passo 3 de 4")}</small>
      <h4>{t("Imagem oficial do Windows")}</h4>
      <div className="mi-f">
        <Icon nome="disc" tamanho={18} />
        <div>
          <b>Win11_24H2_x64.iso</b>
          <em>{pct}%</em>
        </div>
      </div>
      <div className="mi-bar">
        <i style={{ width: `${pct}%` }} />
      </div>
      <p>SHA-256 · {t("a verificar")}</p>
    </div>
  );
}

export function MiniConf({ pergunta = true }: { pergunta?: boolean }) {
  const t = useT();
  return (
    <div className="mc2">
      <small>{t("Passo 4 de 4")}</small>
      <h4>{t("Confirmação")}</h4>
      <p>{t("Só depois de confirmar é que a app altera alguma coisa.")}</p>
      <div className="mc2-b">
        <span className="p1">{pergunta ? t("Deseja formatar?") : t("Formatar")}</span>
        <span className="p2">{t("Deseja cancelar?")}</span>
      </div>
    </div>
  );
}

/** Papel de parede abstrato em azul Windows (fitas de luz), para o fundo das janelas. */
export function Papel({ className = "" }: { className?: string }) {
  return (
    <svg className={`pp ${className}`} viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pp-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#060b30" />
          <stop offset="0.4" stopColor="#1530b4" />
          <stop offset="0.72" stopColor="#4a47e0" />
          <stop offset="1" stopColor="#8a5cf6" />
        </linearGradient>
        <linearGradient id="pp-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9e4ff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#e6ecff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pp-c" cx="0.8" cy="0.1" r="0.7">
          <stop offset="0" stopColor="#7dd3fc" stopOpacity="0.65" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pp-d" cx="0.1" cy="1" r="0.8">
          <stop offset="0" stopColor="#c4a8ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#c4a8ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pp-h" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9c4ff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#1a2a9a" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#pp-a)" />
      <rect width="800" height="500" fill="url(#pp-c)" />
      <rect width="800" height="500" fill="url(#pp-d)" />
      <path d="M0 392C80 340 150 300 240 346S380 300 470 336 640 290 800 372V500H0Z" fill="url(#pp-h)" />
      <path d="M0 440C110 396 200 372 300 408S470 380 560 410 710 380 800 420V500H0Z" fill="url(#pp-h)" opacity=".75" />
      <g fill="none" stroke="url(#pp-b)" strokeLinecap="round">
        <path className="fita f1" d="M-40 330C140 270 260 410 430 350S680 220 860 270" strokeWidth="44" opacity=".34" />
        <path className="fita f2" d="M-40 380C160 320 300 440 470 390S700 280 860 320" strokeWidth="24" opacity=".5" />
        <path className="fita f3" d="M-40 270C120 210 280 330 440 270S690 170 860 200" strokeWidth="8" opacity=".8" />
      </g>
    </svg>
  );
}

export function useEcraCheio() {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    if (!aberto) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", k);
    const ant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = ant;
    };
  }, [aberto]);
  return [aberto, setAberto] as const;
}
