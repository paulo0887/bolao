import { useState } from "react";
import { AnimatePresence } from "motion/react";
import ItemAnimado from "./ItemAnimado";
import Mensagem from "./Mensagem";
import Confirmacao from "./Confirmacao";
import { formatarData } from "../datas";

function ItemJogo({ jogo, qtdPalpites, onSalvar, onRemover }) {
  const [modo, setModo] = useState(null); // null | "editar" | "remover"
  const [timeCasa, setTimeCasa] = useState("");
  const [timeFora, setTimeFora] = useState("");
  const [data, setData] = useState("");
  const [erro, setErro] = useState(null);

  const iniciarEdicao = () => {
    setTimeCasa(jogo.timeCasa);
    setTimeFora(jogo.timeFora);
    setData(jogo.data ?? "");
    setErro(null);
    setModo("editar");
  };

  const salvar = (e) => {
    e.preventDefault();
    const falha = onSalvar({ id: jogo.id, timeCasa, timeFora, data });
    setErro(falha);
    if (!falha) setModo(null);
  };

  const levaPalpites =
    qtdPalpites === 0 ? "" : ` ${qtdPalpites} palpite${qtdPalpites !== 1 ? "s" : ""} também ${qtdPalpites !== 1 ? "serão apagados" : "será apagado"}.`;

  return (
    <ItemAnimado className="game-item">
      {modo === "editar" ? (
        <form className="edicao" onSubmit={salvar}>
          <input className="form-input" aria-label="Time da casa" value={timeCasa} onChange={(e) => setTimeCasa(e.target.value)} />
          <input className="form-input" aria-label="Time visitante" value={timeFora} onChange={(e) => setTimeFora(e.target.value)} />
          <input type="datetime-local" className="form-input" aria-label="Data e hora" value={data} onChange={(e) => setData(e.target.value)} />
          <div className="acoes">
            <button type="submit" className="btn-sm">Salvar</button>
            <button type="button" className="btn-sm" onClick={() => setModo(null)}>Cancelar</button>
          </div>
        </form>
      ) : (
        <>
          <span className="game-data">{formatarData(jogo.data)}</span>
          <div className="game-teams">
            <span className="game-team game-team-home">{jogo.timeCasa}</span>
            <div className="game-score-box">
              {jogo.resultado ? (
                <>
                  <span className="score-pill score-pill-done">{jogo.resultado.placarCasa}</span>
                  <span className="score-sep">×</span>
                  <span className="score-pill score-pill-done">{jogo.resultado.placarFora}</span>
                </>
              ) : (
                <span className="score-sep">×</span>
              )}
            </div>
            <span className="game-team">{jogo.timeFora}</span>
          </div>
          <div className="game-rodape">
            <span className={`status-dot ${jogo.resultado ? "status-done" : "status-pending"}`}>
              <span className={`dot ${jogo.resultado ? "dot-green" : "dot-amber"}`} />
              {jogo.resultado ? "Finalizado" : "Pendente"}
            </span>
            <div className="acoes">
              <button type="button" className="btn-sm" onClick={iniciarEdicao}>Editar</button>
              <button type="button" className="btn-sm btn-sm-danger" onClick={() => setModo("remover")}>Excluir</button>
            </div>
          </div>
        </>
      )}

      {modo === "editar" && erro && <div className="linha-inteira"><Mensagem tipo="error">{erro}</Mensagem></div>}
      {modo === "remover" && (
        <Confirmacao
          pergunta={`Excluir ${jogo.timeCasa} × ${jogo.timeFora}?${levaPalpites}`}
          acao="Sim, excluir"
          onConfirmar={() => onRemover(jogo.id)}
          onCancelar={() => setModo(null)}
        />
      )}
    </ItemAnimado>
  );
}

export default function ListaJogos({ jogos, palpites, onSalvar, onRemover }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Partidas</h2>
        <span className="badge">
          {jogos.length} jogo{jogos.length !== 1 ? "s" : ""}
        </span>
      </div>

      {jogos.length === 0 ? (
        <div className="empty-state">Nenhuma partida cadastrada ainda.</div>
      ) : (
        <ul>
          <AnimatePresence initial={false}>
          {jogos.map((jogo) => (
            <ItemJogo
              key={jogo.id}
              jogo={jogo}
              qtdPalpites={palpites.filter((p) => p.jogoId === jogo.id).length}
              onSalvar={onSalvar}
              onRemover={onRemover}
            />
          ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
