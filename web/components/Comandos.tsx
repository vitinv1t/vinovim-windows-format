"use client";

import { useRef } from "react";
import { useScrollVar } from "@/lib/useScrollVar";

/** Comandos soltos a flutuar com o scroll, cada um a uma velocidade; ao passar o rato, ficam em pílula escura. */
const COMANDOS: { t: string; x: number; y: number; v: number; g: number }[] = [
  { t: "/formatar-limpo", x: 58, y: 18, v: 1.1, g: 30 },
  { t: "/reparar-sistema", x: 8, y: 40, v: 0.6, g: 22 },
  { t: "/verificar-iso", x: 40, y: 8, v: 0.9, g: 18 },
  { t: "/ponto-de-restauro", x: 26, y: 62, v: 1.3, g: 26 },
  { t: "/copiar-relatório", x: 66, y: 56, v: 0.7, g: 24 },
  { t: "/suspender-bitlocker", x: 48, y: 36, v: 1.0, g: 28 },
  { t: "/cópia-de-segurança", x: 4, y: 12, v: 0.5, g: 18 },
  { t: "/modo-de-teste", x: 76, y: 28, v: 1.2, g: 20 },
  { t: "/reinstalar-direto", x: 18, y: 84, v: 0.8, g: 22 },
  { t: "/ver-registo", x: 56, y: 82, v: 1.4, g: 20 },
  { t: "/atalhos", x: 86, y: 70, v: 0.9, g: 16 },
  { t: "/notificações", x: 34, y: 28, v: 0.7, g: 17 },
  { t: "/idioma", x: 90, y: 8, v: 1.1, g: 15 },
  { t: "/atualizar", x: 2, y: 72, v: 1.0, g: 15 },
];

export function Comandos() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollVar(ref);
  return (
    <div ref={ref} className="ed-cmds" aria-hidden="true">
      {COMANDOS.map((c) => (
        <span key={c.t} style={{ left: `${c.x}%`, top: `${c.y}%`, fontSize: c.g, ["--v" as string]: c.v }}>
          {c.t}
        </span>
      ))}
    </div>
  );
}
