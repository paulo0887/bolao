export default function CamposPlacar({ jogo, casa, fora, onCasa, onFora }) {
  const campo = (time, valor, onValor) => (
    <input
      type="number"
      inputMode="numeric"
      min="0"
      max="99"
      className="score-num-input"
      aria-label={`Gols de ${time}`}
      value={valor}
      onChange={(e) => onValor(e.target.value)}
    />
  );

  return (
    <>
      <span className="score-team score-team-right">{jogo.timeCasa}</span>
      {campo(jogo.timeCasa, casa, onCasa)}
      <span className="score-sep">×</span>
      {campo(jogo.timeFora, fora, onFora)}
      <span className="score-team">{jogo.timeFora}</span>
    </>
  );
}
