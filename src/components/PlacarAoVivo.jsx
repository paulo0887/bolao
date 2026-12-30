// Placar do momento, só para acompanhar. Os pontos saem quando o jogo acaba.
export default function PlacarAoVivo({ placar }) {
  return (
    <>
      <strong className="placar">{placar.placarCasa} × {placar.placarFora}</strong>
      <small className="ao-vivo">{placar.tempo}</small>
    </>
  );
}
