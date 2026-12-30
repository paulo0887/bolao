import { useState } from "react";
import Disco from "../Disco";

const LIMITE = 12;

// Antes do jogo os placares são segredo: só se vê quem já deixou o palpite pronto.
export default function QuemPalpitou({ uids, participantes, uid }) {
  const [todos, setTodos] = useState(false);
  const ja = (p) => uids.includes(p.uid);
  const quantos = participantes.filter(ja).length;
  const ordem = [...participantes].sort((a, b) => ja(b) - ja(a));
  const sobram = ordem.length - LIMITE;

  const resumo =
    quantos === 0 ? "Ninguém palpitou ainda"
    : quantos === participantes.length ? "Todos já palpitaram"
    : `${quantos} de ${participantes.length} já ${quantos === 1 ? "palpitou" : "palpitaram"}`;

  if (participantes.length === 1) return null;
  return (
    <div className="banco">
      <h3>{resumo}</h3>
      <ul>
        {(todos ? ordem : ordem.slice(0, LIMITE)).map((p) => (
          <li key={p.uid} className={ja(p) ? "" : "falta"}>
            <Disco chave={p.uid}>{[...p.nome][0].toUpperCase()}</Disco>
            <span>{p.uid === uid ? "Você" : p.nome}</span>
            {!ja(p) && <span className="so-leitor">ainda não palpitou</span>}
          </li>
        ))}
      </ul>
      {sobram > 0 && (
        <button type="button" className="botao-contorno" aria-expanded={todos} onClick={() => setTodos(!todos)}>
          {todos ? "Mostrar menos" : `Ver mais ${sobram}`}
        </button>
      )}
      <p>Os placares aparecem quando o jogo começar.</p>
    </div>
  );
}
