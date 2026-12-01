"use client";

import { motion } from "framer-motion";

/** Título que sobe palavra a palavra de dentro de uma máscara, como no vídeo. */
export function Titulo({ texto, em, className }: { texto: string; em?: string; className?: string }) {
  const palavras = [...texto.split(" ").map((w) => ({ w, e: false })), ...(em ? em.split(" ").map((w) => ({ w, e: true })) : [])];
  return (
    <motion.h2 className={className} initial="o" whileInView="v" viewport={{ once: true, margin: "-90px" }} transition={{ staggerChildren: 0.07 }} aria-label={em ? `${texto} ${em}` : texto}>
      {palavras.map((p, i) => (
        <span key={i} className="ed-pal" aria-hidden="true">
          <motion.span
            style={{ display: "inline-block", fontStyle: p.e ? "italic" : undefined, opacity: p.e ? 0.6 : undefined }}
            variants={{ o: { y: "110%", rotate: 4 }, v: { y: 0, rotate: 0 } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {p.w}
          </motion.span>
          {i < palavras.length - 1 ? " " : ""}
        </span>
      ))}
    </motion.h2>
  );
}
