import { useState } from "react";
import { calcularPontos } from "../regras";
import { useCelular } from "../useCelular";

const TIPO = { 3: "exato", 1: "certo", 0: "", null: "" };

// Palpites já visíveis de um jogo: primeiro o de quem está vendo, depois do que mais pontuou ao que menos pontuou.
export default function Palpites({ jogo, palpites, uid, children }) {
  const [todos, setTodos] = useState(false);
  const limite = useCelular() ? 4 : 8;
  const ehMeu = (p) => Boolean(uid) && p.uid === uid;
  const doJogo = palpites
    .filter((p) => p.jogoId === jogo.id)
    .map((p) => ({ ...p, pontos: calcularPontos(jogo, p) }))
    .sort((a, b) => ehMeu(b) - ehMeu(a) || b.pontos - a.pontos || a.participante.localeCompare(b.participante, "pt-BR"));
  const sobram = doJogo.length - limite;

  return (
    <ul className="palpites" aria-label={`Palpites para ${jogo.timeCasa} × ${jogo.timeFora}`}>
      {(todos ? doJogo : doJogo.slice(0, limite)).map((p) => (
        <li key={p.id} className={`palpite ${TIPO[p.pontos]}${ehMeu(p) ? " meu" : ""}`}>
          {ehMeu(p) ? "Você" : p.participante} <b>{p.placarCasa} × {p.placarFora}</b>
          {p.pontos !== null && <span>{p.pontos > 0 ? `+${p.pontos}` : "0"}</span>}
        </li>
      ))}
      {sobram > 0 && (
        <li>
          <button type="button" className="botao-contorno" aria-expanded={todos} onClick={() => setTodos(!todos)}>
            {todos ? "Mostrar menos" : `Ver mais ${sobram}`}
          </button>
        </li>
      )}
      {children}
    </ul>
  );
}
