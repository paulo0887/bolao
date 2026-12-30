import { useId, useState } from "react";
import Disco from "../Disco";

// Antes do jogo os placares são segredo: só se vê quantos já palpitaram e, abrindo, quem.
export default function QuemPalpitou({ uids, participantes }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  const ja = participantes.filter((p) => uids.includes(p.uid));
  if (ja.length === 0 || participantes.length === 1) return null;

  const faltam = participantes.filter((p) => !uids.includes(p.uid));
  const resumo =
    faltam.length === 0 ? "Todos já palpitaram" : `${ja.length} de ${participantes.length} já ${ja.length === 1 ? "palpitou" : "palpitaram"}`;

  return (
    <div className="quem-palpitou">
      <button type="button" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)}>{resumo}</button>
      <div id={id} hidden={!aberto}>
        <ul className="pessoas-lista" aria-label="Já palpitaram">
          {ja.map((p) => <li key={p.uid}><Disco chave={p.uid} />{p.nome}</li>)}
        </ul>
        {faltam.length > 0 && <p>Falta{faltam.length > 1 && "m"}: {faltam.map((p) => p.nome).join(", ")}</p>}
      </div>
    </div>
  );
}
