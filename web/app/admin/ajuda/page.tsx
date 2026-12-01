import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { lerAjuda, validarAdmin } from "@/lib/servidor";

export const metadata: Metadata = { title: "Assistente · Administração", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminAjuda() {
  const v = await validarAdmin(await cookies());
  if (!v.admin || !v.at) notFound();
  const linhas = await lerAjuda(v.at);
  const sem = linhas.filter((l) => l.tipo === "sem_resposta");
  const votos = linhas.filter((l) => l.tipo === "voto");
  const data = (s: string) => new Date(s).toLocaleString("pt-PT");
  return (
    <main className="ajuda">
      <h1>Assistente de ajuda</h1>
      <p className="intro">O que as pessoas perguntam e como avaliam as respostas. Os dados são anónimos.</p>

      <h2 style={{ fontSize: 20, margin: "28px 0 12px" }}>Perguntas sem resposta ({sem.reduce((a, l) => a + l.total, 0)})</h2>
      <div className="lista">
        {sem.length === 0 && <p className="intro">Ainda nada.</p>}
        {sem.map((l, i) => (
          <details key={i}>
            <summary>
              {l.texto || "(vazio)"} <span style={{ color: "var(--mudo)", fontWeight: 400 }}>· {l.total}×</span>
            </summary>
            <ol>
              <li>Última vez: {data(l.ultimo)}</li>
            </ol>
          </details>
        ))}
      </div>

      <h2 style={{ fontSize: 20, margin: "28px 0 12px" }}>Votos</h2>
      <div className="lista">
        {votos.length === 0 && <p className="intro">Ainda nada.</p>}
        {votos.map((l, i) => (
          <details key={i}>
            <summary>
              {l.voto === "up" ? "👍" : "👎"} {l.texto || "(sem tema)"} <span style={{ color: "var(--mudo)", fontWeight: 400 }}>· {l.total}×</span>
            </summary>
            <ol>
              <li>Última vez: {data(l.ultimo)}</li>
            </ol>
          </details>
        ))}
      </div>
      <a className="btn" href="/">
        Voltar ao site
      </a>
    </main>
  );
}
