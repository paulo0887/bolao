import Camisa from "./Camisa";

// Time, camisa, centro (placar, hora ou campos), camisa, time.
export default function Confronto({ jogo, cores, children }) {
  const r = jogo.resultado;
  const perdeu = (a, b) => (r && r[a] < r[b] ? " perdeu" : "");

  return (
    <div className="confronto">
      <span className={`time casa${perdeu("placarCasa", "placarFora")}`}>{jogo.timeCasa}</span>
      <Camisa time={jogo.timeCasa} cores={cores} />
      <div className="meio">{children}</div>
      <Camisa time={jogo.timeFora} cores={cores} />
      <span className={`time${perdeu("placarFora", "placarCasa")}`}>{jogo.timeFora}</span>
    </div>
  );
}
