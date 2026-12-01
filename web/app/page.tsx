import { Pagina } from "@/components/Pagina";
import { obterRelease } from "@/lib/release";

export const revalidate = 60;

export default async function Inicio() {
  const release = await obterRelease();
  return <Pagina release={release} />;
}
