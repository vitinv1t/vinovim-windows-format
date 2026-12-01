"use client";

import { useEffect } from "react";
import { useT } from "@/components/Idioma";

/** Volta ao início assim que a manutenção terminar. */
export function EstadoManutencao() {
  useEffect(() => {
    const verificar = async () => {
      try {
        const r = await fetch("/api/estado", { cache: "no-store" });
        const e = (await r.json()) as { manutencao: boolean; admin: boolean };
        if (!e.manutencao || e.admin) window.location.replace("/");
      } catch {
        /* continua à espera */
      }
    };
    void verificar();
    const id = setInterval(verificar, 15000);
    return () => clearInterval(id);
  }, []);
  return null;
}

export function TextoManutencao() {
  const t = useT();
  return (
    <>
      <h1>{t("Voltamos já.")}</h1>
      <p>{t("O Vinovim Windows Format está em manutenção por uns minutos. A página abre sozinha quando estiver tudo pronto.")}</p>
    </>
  );
}
