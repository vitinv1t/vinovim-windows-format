/** Anéis que se expandem devagar em loop, como os círculos à volta do ecrã no vídeo. */
export function Ondas({ className = "" }: { className?: string }) {
  return (
    <div className={`ed-ondas ${className}`} aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
