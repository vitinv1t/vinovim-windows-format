"use client";

import { useRef } from "react";
import { useScrollVar } from "@/lib/useScrollVar";
import { useT } from "./Idioma";

/** Cartões de vidro a deslizar em direções opostas com o scroll, e um pedido a ser escrito, como "Complexity, delegated". */
const CARTOES = [
  { x: 6, y: 10, w: 230, h: 64, v: 1.2 },
  { x: 58, y: 4, w: 280, h: 74, v: -1.0 },
  { x: 30, y: 38, w: 200, h: 56, v: 0.7 },
  { x: 72, y: 46, w: 240, h: 64, v: -1.4 },
  { x: 2, y: 62, w: 260, h: 70, v: -0.8 },
  { x: 48, y: 74, w: 190, h: 54, v: 1.1 },
];

export function Cartoes() {
  const ref = useRef<HTMLDivElement>(null);
  useScrollVar(ref);
  const t = useT();
  return (
    <div ref={ref} className="ed-cartoes" aria-hidden="true">
      {CARTOES.map((c, i) => (
        <i key={i} style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w, height: c.h, ["--v" as string]: c.v }} />
      ))}
      <div className="ed-pedido">
        <span>{t("Formate o PC e guarde os meus ficheiros")}</span>
        <b>↑</b>
      </div>
    </div>
  );
}
