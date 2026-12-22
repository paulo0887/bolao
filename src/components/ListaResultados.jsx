import { useState } from "react";
import { AnimatePresence } from "motion/react";
import ItemAnimado from "./ItemAnimado";
import Mensagem from "./Mensagem";
import CamposPlacar from "./CamposPlacar";
import Confirmacao from "./Confirmacao";

function ItemResultado({ jogo, onSalvar, onDesfazer }) {
  const [modo, setModo] = useState(null); // null | "editar" | "desfazer"
  const [casa, setCasa] = useState("");
  const [fora, setFora] = useState("");
  const [erro, setErro] = useState(null);

  const iniciarEdicao = () => {
    setCasa(String(jogo.resultado.placarCasa));
    setFora(String(jogo.resultado.placarFora));
    setErro(null);
    setModo("editar");
  };

  const salvar = (e) => {
    e.preventDefault();
    const falha = onSalvar({ jogoId: jogo.id, placarCasa: casa, placarFora: fora });
    setErro(falha);
    if (!falha) setModo(null);
  };

  return (
    <ItemAnimado className="palpite-item">
      {modo === "editar" ? (
        <form onSubmit={salvar} noValidate>
          <div className="palpite-score">
            <CamposPlacar jogo={jogo} casa={casa} fora={fora} onCasa={setCasa} onFora={setFora} />
          </div>
          {erro && <div className="espaco-acima"><Mensagem tipo="error">{erro}</Mensagem></div>}
          <div className="acoes espaco-acima">
            <button type="submit" className="btn-sm">Salvar</button>
            <button type="button" className="btn-sm" onClick={() => setModo(null)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <>
          <div className="palpite-score">
            <span className="score-team score-team-right">{jogo.timeCasa}</span>
            <span className="score-pill score-pill-done">{jogo.resultado.placarCasa}</span>
            <span className="score-sep">×</span>
            <span className="score-pill score-pill-done">{jogo.resultado.placarFora}</span>
            <span className="score-team">{jogo.timeFora}</span>
          </div>
          <div className="acoes espaco-acima">
            <button type="button" className="btn-sm" onClick={iniciarEdicao}>Corrigir placar</button>
            <button type="button" className="btn-sm btn-sm-danger" onClick={() => setModo("desfazer")}>Desfazer resultado</button>
          </div>
        </>
      )}
      {modo === "desfazer" && (
        <Confirmacao
          pergunta="Voltar esta partida para pendente? Os pontos dela saem do placar."
          acao="Sim, desfazer"
          onConfirmar={() => onDesfazer(jogo.id)}
          onCancelar={() => setModo(null)}
        />
      )}
    </ItemAnimado>
  );
}

export default function ListaResultados({ jogos, onSalvar, onDesfazer }) {
  const finalizados = jogos.filter((j) => j.resultado);

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Resultados</h2>
        <span className="badge">{finalizados.length} de {jogos.length}</span>
      </div>
      {finalizados.length === 0 && <div className="empty-state">Nenhum resultado registrado ainda.</div>}
      <ul>
        <AnimatePresence initial={false}>
        {finalizados.map((jogo) => (
          <ItemResultado key={jogo.id} jogo={jogo} onSalvar={onSalvar} onDesfazer={onDesfazer} />
        ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}
