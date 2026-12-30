import Camisa from "./Camisa";
import { nomeCurto } from "../times";
import { useCelular } from "../useCelular";

// Time, camisa, centro (placar, hora ou campos), camisa, time.
export default function Confronto({ jogo, cores, children }) {
  const celular = useCelular();
  const r = jogo.resultado;
  const classe = (a, b) => (r && r[a] < r[b] ? " perdeu" : "");
  const nome = (time) => (celular ? nomeCurto(time) : time);

  return (
    <div className="confronto">
      <span className={`time casa${classe("placarCasa", "placarFora")}`}>{nome(jogo.timeCasa)}</span>
      <Camisa time={jogo.timeCasa} cores={cores} />
      <div className="meio">{children}</div>
      <Camisa time={jogo.timeFora} cores={cores} />
      <span className={`time${classe("placarFora", "placarCasa")}`}>{nome(jogo.timeFora)}</span>
    </div>
  );
}
