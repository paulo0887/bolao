import Camisa from "./Camisa";
import { nomeCurto } from "../times";
import { useCelular } from "../useCelular";

// Time da casa, centro (placar, hora ou campos) e time visitante.
export default function Confronto({ jogo, cores, children }) {
  const celular = useCelular();
  const r = jogo.resultado;
  const time = (nome, lado, meus, deles) => (
    <div className={`time ${lado}${r && r[meus] < r[deles] ? " perdeu" : ""}`}>
      <Camisa time={nome} cores={cores} />
      <span>{celular ? nomeCurto(nome) : nome}</span>
    </div>
  );

  return (
    <div className="confronto">
      {time(jogo.timeCasa, "casa", "placarCasa", "placarFora")}
      <div className="meio">{children}</div>
      {time(jogo.timeFora, "fora", "placarFora", "placarCasa")}
    </div>
  );
}
