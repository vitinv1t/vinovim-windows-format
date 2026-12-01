import type { ReactNode } from "react";

/**
 * Botão preto com luz de várias cores a correr à volta da borda (ao estilo "Think with AI").
 * Quatro cópias da mesma luz com desfoques diferentes: duas por baixo do preenchimento e duas por cima.
 * A cor roda sozinha por CSS; com movimento reduzido fica parada.
 */
export function BotaoLuz({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" className="bl" onClick={onClick}>
      <span className="bl-l bl-l1" aria-hidden="true" />
      <span className="bl-l bl-l2" aria-hidden="true" />
      <span className="bl-f" aria-hidden="true" />
      <span className="bl-l bl-l3" aria-hidden="true" />
      <svg className="bl-st" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M10 2c.6 4.6 2.4 7.4 8 8-5.6.6-7.4 3.4-8 8-.6-4.600-2.400-7.400-8-8 5.600-.600 7.400-3.400 8-8Z" fill="#cdb9ef" />
        <path d="M19 14c.3 2.200 1.200 3.200 3 3.500-1.800.3-2.700 1.300-3 3.500-.3-2.200-1.200-3.200-3-3.500 1.800-.3 2.700-1.300 3-3.500Z" fill="#a78de2" />
      </svg>
      <span className="bl-t">{children}</span>
    </button>
  );
}
