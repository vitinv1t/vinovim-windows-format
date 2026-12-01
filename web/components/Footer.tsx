import { GITHUB_URL } from "@/lib/config";
import { Icon, Logo } from "./Icon";

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="linhas">
          <a className="marca" href="/">
            <Logo tamanho={28} />
            Vinovim
          </a>
          <span className="e" />
          <a className="lig p" href="#download">
            Windows Format
          </a>
          <a className="lig" href={GITHUB_URL}>
            Código no GitHub
            <Icon nome="arrowUpRight" tamanho={15} />
          </a>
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
