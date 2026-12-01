"use client";

import { useEffect, useState } from "react";
import { Icon, type NomeIcone } from "./Icon";
import { useT } from "./Idioma";

const PASSOS: { icone: NomeIcone; titulo: string; sub: string }[] = [
  { icone: "scan", titulo: "Diagnóstico", sub: "Disco, energia e licença" },
  { icone: "hardDrive", titulo: "Partição temporária", sub: "VINOVIM_BOOT no próprio disco" },
  { icone: "disc", titulo: "Instalador oficial", sub: "ISO da Microsoft, verificada" },
  { icone: "check", titulo: "Windows novo", sub: "Sem restos, sem pen-drive" },
];

/**
 * Do pedido ao Windows novo: o pedido é escrito e os quatro passos acendem um a um, em ciclo contínuo.
 * Fase 0 escreve, 1 a 4 são os passos, 5 mostra o fim e 6 espera antes de recomeçar.
 */
export function Cartoes() {
  const t = useT();
  const [fase, setFase] = useState(0);
  const [ciclo, setCiclo] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFase(5);
      return;
    }
    const id = window.setInterval(() => {
      setFase((f) => {
        if (f >= 6) {
          setCiclo((c) => c + 1);
          return 0;
        }
        return f + 1;
      });
    }, fase === 0 ? 2300 : 1500);
    return () => window.clearInterval(id);
  }, [fase]);

  return (
    <div className="fl" aria-hidden="true">
      <div className="fl-pedido">
        <Icon nome="terminal" tamanho={16} />
        <span key={ciclo} className={fase === 0 ? "escreve" : "feito"}>
          {t("Formate o PC e guarde os meus ficheiros")}
        </span>
        <b>↑</b>
      </div>

      <div className="fl-linha">
        <i style={{ transform: `scaleX(${Math.min(1, Math.max(0, (fase - 1) / 3))})` }} />
      </div>

      <div className="fl-passos">
        {PASSOS.map((p, i) => {
          const estado = fase > i + 1 || fase >= 5 ? "ok" : fase === i + 1 ? "act" : "";
          return (
            <div key={p.titulo} className={`fl-p ${estado}`}>
              <span className="fl-ic">{estado === "ok" ? <Icon nome="check" tamanho={20} /> : <Icon nome={p.icone} tamanho={20} />}</span>
              <b>{t(p.titulo)}</b>
              <small>{t(p.sub)}</small>
              <em />
            </div>
          );
        })}
      </div>

      <div className={`fl-fim${fase >= 5 ? " on" : ""}`}>{t("Concluído. Windows novo, sem restos.")}</div>
    </div>
  );
}
