"use client";

import { useRef, type ReactNode } from "react";
import { useScrollVar } from "@/lib/useScrollVar";

/** A palavra enorme do fundo das secções escuras: sobe com o scroll, como no vídeo. */
export function Gigante({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollVar(ref);
  return (
    <div ref={ref} className="ed-gigante" aria-hidden="true">
      <span>{children}</span>
    </div>
  );
}
