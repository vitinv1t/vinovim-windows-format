import { ECOSSISTEMA, GITHUB_URL } from "@/lib/config";
import { Logo } from "./Icon";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="linhas">
          <a className="marca" href="/">
            <Logo tamanho={26} />
            Vinovim
          </a>
          <nav aria-label="Projetos Vinovim">
            {ECOSSISTEMA.map((p) => (
              <a key={p.nome} href={p.url} className={p.url === "/" ? "atual" : undefined}>
                {p.nome}
              </a>
            ))}
          </nav>
          <span className="e" />
          <a href={GITHUB_URL}>Código no GitHub</a>
        </div>
        <div className="gigante" aria-hidden="true">
          vinovim<span>.</span>
        </div>
        <div className="peq">
          <span>© 2026 Vinovim</span>
          <span>Windows é marca da Microsoft. Projeto independente.</span>
        </div>
      </div>
    </footer>
  );
}
