import { Pagina } from "@/components/Pagina";
import { obterRelease } from "@/lib/release";
import { EM_BREVE } from "@/lib/config";

export const revalidate = 60;

export default async function Inicio() {
  const release = EM_BREVE ? null : await obterRelease();
  return <Pagina release={release} />;
}
