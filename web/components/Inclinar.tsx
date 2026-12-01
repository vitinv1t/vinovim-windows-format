"use client";

import { useRef, type ReactNode } from "react";
import { useScrollVar } from "@/lib/useScrollVar";

/** A janela da app entra deitada em perspetiva e endireita-se com o scroll. */
export function Inclinar({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollVar(ref);
  return (
    <div ref={ref} className={`ed-inclina ${className ?? ""}`}>
      <div className="ed-inclina-i">{children}</div>
    </div>
  );
}
