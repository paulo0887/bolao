// Dois campos de gols. `quem` completa o rótulo lido por leitores de tela.
export default function CampoPlacar({ jogo, quem, valor, onMudar }) {
  const campo = (lado, time) => (
    <input
      type="number"
      inputMode="numeric"
      min="0"
      max="99"
      className="gol"
      aria-label={`Gols: ${time}${quem ? `, palpite de ${quem}` : ""}`}
      value={valor[lado]}
      onChange={(e) => onMudar({ ...valor, [lado]: e.target.value })}
    />
  );

  return (
    <span className="campo-placar">
      {campo("placarCasa", jogo.timeCasa)}
      <span aria-hidden="true">×</span>
      {campo("placarFora", jogo.timeFora)}
    </span>
  );
}
