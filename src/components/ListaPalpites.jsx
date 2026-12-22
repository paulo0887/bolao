import { useState } from "react";
import { AnimatePresence } from "motion/react";
import ItemAnimado from "./ItemAnimado";
import Mensagem from "./Mensagem";
import CamposPlacar from "./CamposPlacar";
import Confirmacao from "./Confirmacao";

const PONTOS = {
  3: { label: "Placar exato · 3 pts", cls: "pts-3" },
  1: { label: "Vencedor certo · 1 pt", cls: "pts-1" },
  0: { label: "0 pts", cls: "pts-0" },
};
const EMPATE = { label: "Empate certo · 1 pt", cls: "pts-1" };

// A edição mora dentro de cada item, então remover outro palpite não a desloca.
function ItemPalpite({ palpite, jogo, pontos, onEditar, onRemover }) {
  const [modo, setModo] = useState(null); // null | "editar" | "remover"
  const [casa, setCasa] = useState("");
  const [fora, setFora] = useState("");
  const [erro, setErro] = useState(null);

  const aberto = !jogo.resultado;
  const editando = aberto && modo === "editar";
  const empate = pontos === 1 && palpite.placarCasa === palpite.placarFora;
  const badge = empate ? EMPATE : PONTOS[pontos];

  const iniciarEdicao = () => {
    setCasa(String(palpite.placarCasa));
    setFora(String(palpite.placarFora));
    setErro(null);
    setModo("editar");
  };

  const salvar = (e) => {
    e.preventDefault();
    const falha = onEditar({ id: palpite.id, placarCasa: casa, placarFora: fora });
    setErro(falha);
    if (!falha) setModo(null);
  };

  return (
    <ItemAnimado className="palpite-item">
      <div className="palpite-top">
        <div className="palpite-left">
          <span className="palpite-name">{palpite.participante}</span>
        </div>
        <div className="palpite-right">
          {badge && <span className={`badge-pts ${badge.cls}`}>{badge.label}</span>}
          {aberto && !editando && (
            <>
              <button type="button" className="btn-sm" onClick={iniciarEdicao}>Editar</button>
              <button type="button" className="btn-sm btn-sm-danger" onClick={() => setModo("remover")}>Remover</button>
            </>
          )}
        </div>
      </div>

      {editando ? (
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
        <div className="palpite-score">
          <span className="score-team score-team-right">{jogo.timeCasa}</span>
          <span className="score-pill score-pill-violet">{palpite.placarCasa}</span>
          <span className="score-sep">×</span>
          <span className="score-pill score-pill-violet">{palpite.placarFora}</span>
          <span className="score-team">{jogo.timeFora}</span>
        </div>
      )}

      {aberto && modo === "remover" && (
        <Confirmacao
          pergunta={`Remover o palpite de ${palpite.participante}?`}
          acao="Sim, remover"
          onConfirmar={() => onRemover(palpite.id)}
          onCancelar={() => setModo(null)}
        />
      )}
    </ItemAnimado>
  );
}

export default function ListaPalpites({ palpites, jogos, calcularPontos, onEditar, onRemover }) {
  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Palpites</h2>
        <span className="badge">
          {palpites.length} palpite{palpites.length !== 1 ? "s" : ""}
        </span>
      </div>

      {palpites.length === 0 ? (
        <div className="empty-state">Nenhum palpite registrado ainda.</div>
      ) : (
        <ul>
          <AnimatePresence initial={false}>
          {palpites.map((palpite) => (
            <ItemPalpite
              key={palpite.id}
              palpite={palpite}
              jogo={jogos.find((j) => j.id === palpite.jogoId)}
              pontos={calcularPontos(jogos, palpite)}
              onEditar={onEditar}
              onRemover={onRemover}
            />
          ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
