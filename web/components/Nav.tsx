import Ancora from "./Ancora";
import { Logo } from "./Icon";

export function Nav() {
  return (
    <header className="nav">
      <div className="caixa">
        <a className="marca" href="/" aria-label="Vinovim Windows Format, início">
          <Logo />
          Vinovim <span>Windows</span>
        </a>
        <nav className="links" aria-label="Secções">
          <Ancora alvo="como-funciona">Como funciona</Ancora>
          <Ancora alvo="modos">Modos</Ancora>
          <Ancora alvo="seguranca">Segurança</Ancora>
          <Ancora alvo="perguntas">Perguntas</Ancora>
        </nav>
        <Ancora className="btn s p" alvo="download">
          Descarregar
        </Ancora>
      </div>
    </header>
  );
}
