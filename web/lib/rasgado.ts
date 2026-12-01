/**
 * Borda de papel rasgado: um polígono (clip-path) cujo topo é irregular. A sequência é fixa (gerador determinístico),
 * por isso o servidor e o browser desenham o mesmo.
 */
export function rasgado(semente: number, passos = 54, amplitude = 20): string {
  let s = semente;
  const aleatorio = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pontos: string[] = [];
  for (let i = 0; i <= passos; i++) {
    const x = ((i / passos) * 100).toFixed(2);
    const y = (3 + aleatorio() * amplitude + (i % 2 ? 2 : 0)).toFixed(1);
    pontos.push(`${x}% ${y}px`);
  }
  return `polygon(${pontos.join(",")},100% 100%,0 100%)`;
}
