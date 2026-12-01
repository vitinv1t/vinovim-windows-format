import { json, mesmaOrigem } from "@/lib/pedido";
import { registarAjuda } from "@/lib/servidor";

// Voto "Útil / Não útil" ou pergunta sem resposta do assistente da página de ajuda.
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return json({ ok: false }, 403);
  const corpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!corpo) return json({ ok: false }, 400);
  const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : undefined);
  const tipo = corpo.tipo === "voto" || corpo.tipo === "sem_resposta" ? corpo.tipo : null;
  if (!tipo) return json({ ok: false }, 400);
  const voto = corpo.voto === "up" || corpo.voto === "down" ? corpo.voto : undefined;
  if (tipo === "voto" && !voto) return json({ ok: false }, 400);
  await registarAjuda({
    tipo,
    pergunta: texto(corpo.pergunta, 200),
    tema: texto(corpo.tema, 160),
    voto,
    idioma: texto(corpo.idioma, 8),
  });
  return json({ ok: true });
}
