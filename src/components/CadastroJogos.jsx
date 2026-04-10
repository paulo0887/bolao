import { useState } from "react";

export default function CadastroJogos({ onAdicionarJogo }) {
  const [timeCasa, setTimeCasa] = useState("");
  const [timeFora, setTimeFora] = useState("");
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!timeCasa.trim() || !timeFora.trim()) return;
    onAdicionarJogo({ timeCasa: timeCasa.trim(), timeFora: timeFora.trim() });
    setTimeCasa("");
    setTimeFora("");
    setFeedback("Partida cadastrada com sucesso!");
    setTimeout(() => setFeedback(null), 2500);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <div className="card-header-icon" style={{ background: "#dcfce7" }}>
            <svg viewBox="0 0 24 24" fill="#16a34a" width="14" height="14">
              <circle cx="12" cy="12" r="10" />
              <path fill="white" d="M12 7v5l3 3-1.4 1.4L10 13V7z" />
            </svg>
          </div>
          <span className="card-title">Cadastrar Partida</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card-body">
        <div className="vs-row">
          <div className="form-group">
            <label className="form-label">Time da Casa</label>
            <input
              type="text"
              className="form-input"
              value={timeCasa}
              onChange={(e) => setTimeCasa(e.target.value)}
              placeholder="Ex: Flamengo"
            />
          </div>
          <span className="vs-separator">VS</span>
          <div className="form-group">
            <label className="form-label">Time Visitante</label>
            <input
              type="text"
              className="form-input"
              value={timeFora}
              onChange={(e) => setTimeFora(e.target.value)}
              placeholder="Ex: Corinthians"
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-green"
          disabled={!timeCasa.trim() || !timeFora.trim()}
        >
          Adicionar Partida
        </button>

        {feedback && (
          <div className="alert alert-success">{feedback}</div>
        )}
      </form>
    </div>
  );
}
