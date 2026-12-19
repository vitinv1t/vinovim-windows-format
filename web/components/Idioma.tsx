"use client";

import { Icon } from "./Icon";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  CHAVE_ARMAZENAMENTO,
  IDIOMAS,
  IDIOMA_PADRAO,
  idiomaValido,
  infoIdioma,
  traduzir,
  type Idioma,
} from "@/lib/i18n";

type Ctx = { idioma: Idioma; definir: (i: Idioma) => void };
const Contexto = createContext<Ctx>({ idioma: IDIOMA_PADRAO, definir: () => {} });

/** Escolhe o idioma: ?lang= no endereço, depois a escolha guardada, depois o idioma do browser. */
export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [idioma, setIdioma] = useState<Idioma>(IDIOMA_PADRAO);

  useEffect(() => {
    let escolhido: Idioma | null = null;
    try {
      escolhido = idiomaValido(new URLSearchParams(window.location.search).get("lang"));
      if (escolhido) {
        localStorage.setItem(CHAVE_ARMAZENAMENTO, escolhido);
      } else {
        escolhido = idiomaValido(localStorage.getItem(CHAVE_ARMAZENAMENTO));
      }
    } catch {
      /* armazenamento indisponível */
    }
    if (!escolhido) escolhido = idiomaValido(navigator.language) ?? IDIOMA_PADRAO;
    setIdioma(escolhido);
  }, []);

  useEffect(() => {
    document.documentElement.lang = infoIdioma(idioma).html;
    document.title = traduzir(idioma, "Vinovim Windows Format · Formatar o Windows sem pen-drive");
    const meta = document.querySelector('meta[name="description"]');
    if (meta)
      meta.setAttribute(
        "content",
        traduzir(
          idioma,
          "Formate e reinstale o Windows 10 e 11 sem pen-drive, ou repare o \"Repor este PC\" avariado. Gratuito, com o instalador oficial da Microsoft.",
        ),
      );
  }, [idioma]);

  const definir = useCallback((i: Idioma) => {
    setIdioma(i);
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, i);
    } catch {
      /* ignora */
    }
  }, []);

  const valor = useMemo(() => ({ idioma, definir }), [idioma, definir]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma() {
  return useContext(Contexto);
}

/** Devolve a função de tradução do idioma atual. */
export function useT() {
  const { idioma } = useContext(Contexto);
  return useCallback((chave: string, ...args: (string | number)[]) => traduzir(idioma, chave, ...args), [idioma]);
}

/** Menu para mudar o idioma do site. */
export function SeletorIdioma() {
  const { idioma, definir } = useIdioma();
  const t = useT();
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("mousedown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto]);

  const atual = infoIdioma(idioma);
  return (
    <div className="idioma" ref={ref}>
      <button
        type="button"
        className="idioma-btn"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-label={t("Idioma do site")}
        onClick={() => setAberto((a) => !a)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9Z" />
        </svg>
        {atual.curto}
      </button>
      {aberto && (
        <ul className="idioma-lista" role="listbox" aria-label={t("Idioma do site")}>
          {IDIOMAS.map((i) => (
            <li key={i.codigo} role="option" aria-selected={i.codigo === idioma}>
              <button
                type="button"
                className={i.codigo === idioma ? "on" : ""}
                lang={i.html}
                onClick={() => {
                  definir(i.codigo);
                  setAberto(false);
                }}
              >
                <span>{i.nome}</span>
                {i.codigo === idioma && <b aria-hidden="true"><Icon nome="check" tamanho={15} /></b>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
