"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";

/** Link para uma secção da página: desliza até lá sem pôr "#secção" no endereço. */
export default function Ancora({
  alvo,
  children,
  ...resto
}: { alvo: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      href={`#${alvo}`}
      {...resto}
      onClick={(e) => {
        const el = document.getElementById(alvo);
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }}
    >
      {children}
    </a>
  );
}
