import { useState } from "react";
import ItemAnimado from "./ItemAnimado";
import Confirmacao from "./Confirmacao";
import Confronto from "./Confronto";
import Menu from "./Menu";
import Palpites from "./Palpites";
import PlacarAoVivo from "./PlacarAoVivo";
import { horaDe } from "../datas";
import { listarParticipantes, palpiteFechado } from "../regras";
import { descreverJogo, faltaPlacar } from "../situacao";

export default function LinhaJogo({ jogo, aoVivo, agora, seguida, palpites, participantes, cores, onAbrir, onExcluir, onDesfazer }) {
  const [confirmar, setConfirmar] = useState(null); // null | "excluir" | "desfazer"

  const encerrado = Boolean(jogo.resultado);
  const doJogo = palpites.filter((p) => p.jogoId === jogo.id);
  const jaPalpitaram = new Set(listarParticipantes(doJogo));
  const faltam = participantes.filter((nome) => !jaPalpitaram.has(nome));
  const textoPalpitar =
    doJogo.length === 0 ? "Dar os palpites" : faltam.length === 1 ? `Falta ${faltam[0]}` : `Faltam ${faltam.length} pessoas`;
  const fechado = palpiteFechado(jogo, agora);
  // Nas ligas o placar chega sozinho; o botão só aparece se ele demorar demais.
  const esperaResultado = faltaPlacar(jogo, agora);
  const legenda = descreverJogo(jogo, agora);

  const nomeJogo = `${jogo.timeCasa} × ${jogo.timeFora}`;
  const opcoes = [
    !fechado && { texto: "Editar palpites", acao: () => onAbrir("palpites", jogo.id) },
    !encerrado && (!jogo.liga || fechado) && { texto: "Lançar resultado", acao: () => onAbrir("resultado", jogo.id) },
    encerrado && { texto: "Corrigir placar", acao: () => onAbrir("resultado", jogo.id) },
    encerrado && !jogo.liga && { texto: "Desfazer resultado", acao: () => setConfirmar("desfazer") },
    encerrado && jogo.liga && jogo.resultadoManual && { texto: "Usar placar automático", acao: () => onDesfazer(jogo.id) },
    !jogo.liga && { texto: "Editar partida", acao: () => onAbrir("partida", jogo.id) },
    // Um jogo aberto de liga seguida voltaria na próxima busca.
    (!seguida || fechado) && { texto: "Excluir partida", perigo: true, acao: () => setConfirmar("excluir") },
  ].filter(Boolean);

  return (
    <ItemAnimado className="jogo">
      <Confronto jogo={jogo} cores={cores}>
        {encerrado ? (
          <>
            <strong className="placar">{jogo.resultado.placarCasa} × {jogo.resultado.placarFora}</strong>
            <small>Encerrado</small>
          </>
        ) : fechado && aoVivo ? <PlacarAoVivo placar={aoVivo} /> : (
          <>
            <strong className="hora">{horaDe(jogo) ?? "×"}</strong>
            {legenda && <small>{legenda}</small>}
          </>
        )}
      </Confronto>

      <Palpites jogo={jogo} palpites={palpites} placar={fechado ? aoVivo : null}>
        {!fechado && (doJogo.length === 0 || faltam.length > 0) && (
          <button type="button" className="botao-contorno" onClick={() => onAbrir("palpites", jogo.id)}>{textoPalpitar}</button>
        )}
        {esperaResultado && (
          <button type="button" className="botao-contorno" onClick={() => onAbrir("resultado", jogo.id)}>Lançar resultado</button>
        )}
      </Palpites>

      <Menu rotulo={`Opções de ${nomeJogo}`} opcoes={opcoes} />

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
