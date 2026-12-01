import type { Metadata } from "next";
import { Ajuda } from "./Ajuda";

export const metadata: Metadata = {
  title: "Ajuda · Problemas comuns · Vinovim Windows Format",
  description: "Soluções para os problemas mais comuns: BitLocker, disco MBR com 4 partições, ISO errada e mais.",
  alternates: { canonical: "/ajuda" },
};

export default function Pagina() {
  return <Ajuda />;
}
