import { useState } from "react";
import ItemAnimado from "./ItemAnimado";
import Confirmacao from "./Confirmacao";
import Confronto from "./Confronto";
import Menu from "./Menu";
import { horaDe, jaComecou } from "../datas";
import { calcularPontos, listarParticipantes } from "../regras";

const LIMITE = 8;
const TIPO = { 3: "exato", 1: "certo", 0: "", null: "" };

export default function LinhaJogo({ jogo, palpites, participantes, cores, onAbrir, onExcluir, onDesfazer }) {
  const [confirmar, setConfirmar] = useState(null); // null | "excluir" | "desfazer"
  const [todos, setTodos] = useState(false);

  const encerrado = Boolean(jogo.resultado);
  const doJogo = palpites
    .filter((p) => p.jogoId === jogo.id)
    .map((p) => ({ ...p, pontos: calcularPontos(jogo, p) }))
    .sort((a, b) => b.pontos - a.pontos || a.participante.localeCompare(b.participante, "pt-BR"));
  const visiveis = todos ? doJogo : doJogo.slice(0, LIMITE);

  const jaPalpitaram = new Set(listarParticipantes(doJogo));
  const faltam = participantes.filter((nome) => !jaPalpitaram.has(nome));
  const textoPalpitar =
    doJogo.length === 0 ? "Dar os palpites" : faltam.length === 1 ? `Falta ${faltam[0]}` : `Faltam ${faltam.length} pessoas`;
  const esperaResultado = !encerrado && (jaComecou(jogo) || !jogo.data);

  const nomeJogo = `${jogo.timeCasa} × ${jogo.timeFora}`;
  const opcoes = encerrado
    ? [
        { texto: "Corrigir placar", acao: () => onAbrir("resultado", jogo.id) },
        { texto: "Desfazer resultado", acao: () => setConfirmar("desfazer") },
      ]
    : [
        { texto: "Editar palpites", acao: () => onAbrir("palpites", jogo.id) },
        { texto: "Lançar resultado", acao: () => onAbrir("resultado", jogo.id) },
      ];

  return (
    <ItemAnimado className="jogo">
      <Confronto jogo={jogo} cores={cores}>
        {encerrado ? (
          <>
            <strong className="placar">{jogo.resultado.placarCasa} × {jogo.resultado.placarFora}</strong>
            <small>Encerrado</small>
          </>
        ) : (
          <strong className="hora">{horaDe(jogo.data) ?? "×"}</strong>
        )}
      </Confronto>

      <ul className="palpites" aria-label={`Palpites para ${nomeJogo}`}>
        {visiveis.map((p) => (
          <li key={p.id} className={`palpite ${TIPO[p.pontos]}`}>
            {p.participante} <b>{p.placarCasa} × {p.placarFora}</b>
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
        {!encerrado && (doJogo.length === 0 || faltam.length > 0) && (
          <li><button type="button" className="botao-contorno" onClick={() => onAbrir("palpites", jogo.id)}>{textoPalpitar}</button></li>
        )}
        {esperaResultado && (
          <li><button type="button" className="botao-contorno" onClick={() => onAbrir("resultado", jogo.id)}>Lançar resultado</button></li>
        )}
      </ul>

      <Menu
        rotulo={`Opções de ${nomeJogo}`}
        opcoes={[
          ...opcoes,
          { texto: "Editar partida", acao: () => onAbrir("partida", jogo.id) },
          { texto: "Excluir partida", perigo: true, acao: () => setConfirmar("excluir") },
        ]}
      />

      {confirmar === "excluir" && (
        <Confirmacao
          pergunta={
            `Excluir ${nomeJogo}?` +
            (doJogo.length === 1 ? " 1 palpite também será apagado." : "") +
            (doJogo.length > 1 ? ` ${doJogo.length} palpites também serão apagados.` : "")
          }
          acao="Excluir"
          onConfirmar={() => onExcluir(jogo.id)}
          onCancelar={() => setConfirmar(null)}
        />
      )}
      {confirmar === "desfazer" && encerrado && (
        <Confirmacao
          pergunta="Desfazer este resultado? Os pontos dele saem da classificação."
          acao="Desfazer"
          onConfirmar={() => {
            setConfirmar(null);
            onDesfazer(jogo.id);
          }}
          onCancelar={() => setConfirmar(null)}
        />
      )}
    </ItemAnimado>
  );
}
