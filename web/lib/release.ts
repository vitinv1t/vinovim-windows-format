import { infoIdioma, type Idioma } from "./i18n";
import { GITHUB_REPO, GITHUB_URL } from "./config";

export type Artefacto = { nome: string; url: string; tamanho: number };

export type Release = {
  versao: string;
  data: string;
  url: string;
  x64?: Artefacto;
  arm64?: Artefacto;
  setupX64?: Artefacto;
  setupArm64?: Artefacto;
  sha256sums?: Artefacto;
  /** Total de transferências dos instaladores em todas as versões (da API do GitHub). */
  transferencias?: number;
};

type AssetGitHub = { name: string; browser_download_url: string; size: number; download_count?: number };
export type ReleaseGitHub = { tag_name: string; published_at: string; html_url: string; assets: AssetGitHub[] };

export const URL_API_RELEASE = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

/** Converte a resposta da API do GitHub (usado no servidor e no browser). */
export function converterRelease(dados: ReleaseGitHub): Release {
  const achar = (teste: (n: string) => boolean): Artefacto | undefined => {
    const a = dados.assets.find((x) => teste(x.name.toLowerCase()));
    return a ? { nome: a.name, url: a.browser_download_url, tamanho: a.size } : undefined;
  };
  return {
    versao: dados.tag_name,
    data: dados.published_at,
    url: dados.html_url,
    x64: achar((n) => n.endsWith(".exe") && n.includes("x64") && !n.includes("setup")),
    arm64: achar((n) => n.endsWith(".exe") && n.includes("arm64") && !n.includes("setup")),
    setupX64: achar((n) => n.endsWith(".exe") && n.includes("x64") && n.includes("setup")),
    setupArm64: achar((n) => n.endsWith(".exe") && n.includes("arm64") && n.includes("setup")),
    sha256sums: achar((n) => n === "sha256sums.txt"),
  };
}

function cabecalhosGitHub() {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "vinovim-windows-format-web",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return headers;
}

/** Soma as transferências dos .exe de todas as versões (cache de 1 hora). */
async function contarTransferencias(): Promise<number | undefined> {
  try {
    const r = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100`, { headers: cabecalhosGitHub(), next: { revalidate: 3600 } });
    if (!r.ok) return undefined;
    const lista = (await r.json()) as { assets: AssetGitHub[] }[];
    return lista.reduce((t, rel) => t + rel.assets.filter((a) => a.name.toLowerCase().endsWith(".exe")).reduce((x, a) => x + (a.download_count ?? 0), 0), 0);
  } catch {
    return undefined;
  }
}

/** Lê a release mais recente na API do GitHub (cache de 5 minutos). */
export async function obterRelease(): Promise<Release | null> {
  try {
    const [r, transferencias] = await Promise.all([
      fetch(URL_API_RELEASE, { headers: cabecalhosGitHub(), next: { revalidate: 60 } }),
      contarTransferencias(),
    ]);
    if (!r.ok) return null;
    return { ...converterRelease((await r.json()) as ReleaseGitHub), transferencias };
  } catch {
    return null;
  }
}

export const URL_RELEASES = `${GITHUB_URL}/releases`;

export function formatarTamanho(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

export function formatarData(iso: string, idioma: Idioma = "pt-PT") {
  return new Intl.DateTimeFormat(infoIdioma(idioma).intl, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}
