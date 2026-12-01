import { DICT } from "./traducoes";

/** Idiomas disponíveis. O texto original do site é português de Portugal (pt-PT) e serve de chave. */
export const IDIOMAS = [
  { codigo: "pt-PT", nome: "Português (Portugal)", curto: "PT", html: "pt-PT", intl: "pt-PT" },
  { codigo: "en", nome: "English", curto: "EN", html: "en", intl: "en-GB" },
  { codigo: "es", nome: "Español", curto: "ES", html: "es", intl: "es-ES" },
  { codigo: "pt-BR", nome: "Português (Brasil)", curto: "BR", html: "pt-BR", intl: "pt-BR" },
] as const;

export type Idioma = (typeof IDIOMAS)[number]["codigo"];
export const IDIOMA_PADRAO: Idioma = "pt-PT";
export const CHAVE_ARMAZENAMENTO = "vinovim-idioma";

export function idiomaValido(v: string | null | undefined): Idioma | null {
  if (!v) return null;
  const x = v.trim().toLowerCase();
  if (x === "pt-br" || x === "br") return "pt-BR";
  if (x === "pt-pt" || x === "pt") return "pt-PT";
  if (x.startsWith("en")) return "en";
  if (x.startsWith("es")) return "es";
  return null;
}

export function infoIdioma(i: Idioma) {
  return IDIOMAS.find((x) => x.codigo === i) ?? IDIOMAS[0];
}

/** Traduz um texto escrito em pt-PT. Sem tradução, devolve o original. Substitui {0}, {1}... */
export function traduzir(idioma: Idioma, chave: string, ...args: (string | number)[]): string {
  const base = idioma === "pt-PT" ? chave : (DICT[idioma]?.[chave] ?? chave);
  return args.length ? base.replace(/\{(\d+)\}/g, (m, n) => String(args[Number(n)] ?? m)) : base;
}
