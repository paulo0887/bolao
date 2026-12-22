import { useState } from "react";
import Mensagem from "./Mensagem";

export default function CadastroJogos({ onAdicionarJogo }) {
  const [timeCasa, setTimeCasa] = useState("");
  const [timeFora, setTimeFora] = useState("");
  const [data, setData] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [erro, setErro] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const falha = onAdicionarJogo({ timeCasa, timeFora, data });
    setErro(falha);
    if (falha) return;
    setTimeCasa("");
    setTimeFora("");
    setData("");
    setFeedback("Partida cadastrada!");
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Cadastrar partida</h2>
      </div>

      <form onSubmit={handleSubmit} className="card-body">
        <div className="vs-row">
          <div className="form-group">
            <label className="form-label">Time da casa</label>
            <input
              type="text"
              className="form-input"
              value={timeCasa}
              onChange={(e) => setTimeCasa(e.target.value)}
              aria-label="Time da casa"
              placeholder="Ex: Flamengo"
            />
          </div>
          <span className="vs-separator">×</span>
          <div className="form-group">
            <label className="form-label">Time visitante</label>
            <input
              type="text"
              className="form-input"
              value={timeFora}
              onChange={(e) => setTimeFora(e.target.value)}
              aria-label="Time visitante"
              placeholder="Ex: Corinthians"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="data-jogo">Data e hora (opcional)</label>
          <input
            id="data-jogo"
            type="datetime-local"
            className="form-input"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </div>

        <button
          type="submit"
          className="btn"
          disabled={!timeCasa.trim() || !timeFora.trim()}
        >
          Adicionar partida
        </button>

        {erro && <Mensagem tipo="error">{erro}</Mensagem>}
        {feedback && (
          <Mensagem tipo="success">{feedback}</Mensagem>
        )}
      </form>
    </div>
  );
}
