import { contarTempo } from "../contagem";
import { useAgora } from "../useAgora";

// Quanto falta para o jogo. Tem o próprio relógio para não redesenhar a lista inteira a cada segundo.
export default function Contador({ jogo }) {
  const conta = contarTempo(jogo, useAgora(1000));
  return conta && <small className={conta.perto ? "contador perto" : "contador"}>{conta.texto}</small>;
}
