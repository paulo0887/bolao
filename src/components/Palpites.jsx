import { useState } from "react";
import { calcularPontos } from "../regras";

const LIMITE = 8;
const TIPO = { 3: "exato", 1: "certo", 0: "", null: "" };

// Palpites já visíveis de um jogo, do que mais pontuou ao que menos pontuou.
export default function Palpites({ jogo, palpites, uid, children }) {
  const [todos, setTodos] = useState(false);
  const doJogo = palpites
    .filter((p) => p.jogoId === jogo.id)
    .map((p) => ({ ...p, pontos: calcularPontos(jogo, p) }))
    .sort((a, b) => b.pontos - a.pontos || a.participante.localeCompare(b.participante, "pt-BR"));

  return (
    <ul className="palpites" aria-label={`Palpites para ${jogo.timeCasa} × ${jogo.timeFora}`}>
      {(todos ? doJogo : doJogo.slice(0, LIMITE)).map((p) => (
        <li key={p.id} className={`palpite ${TIPO[p.pontos]}`}>
          {p.participante}{uid && p.uid === uid && " (você)"} <b>{p.placarCasa} × {p.placarFora}</b>
          {p.pontos !== null && <span>{p.pontos > 0 ? `+${p.pontos}` : "0"}</span>}
        </li>
      ))}
      {doJogo.length > LIMITE && (
        <li>
          <button type="button" className="botao-contorno" onClick={() => setTodos(!todos)}>
            {todos ? "Mostrar menos" : `Ver mais ${doJogo.length - LIMITE}`}
          </button>
        </li>
      )}
      {children}
    </ul>
  );
}
