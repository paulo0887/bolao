import { useState } from "react";

export default function ResultadoJogo({ jogos, onRegistrarResultado }) {
  const [jogoId, setJogoId] = useState("");
  const [placarCasa, setPlacarCasa] = useState("");
  const [placarFora, setPlacarFora] = useState("");
  const [sucesso, setSucesso] = useState(null);

  const jogosPendentes = jogos.filter((j) => !j.resultado);
  const jogoSelecionado = jogos.find((j) => j.id === Number(jogoId));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!jogoId || placarCasa === "" || placarFora === "") return;

    onRegistrarResultado({
      jogoId: Number(jogoId),
      placarCasa: Number(placarCasa),
      placarFora: Number(placarFora),
    });

    setSucesso("Resultado registrado com sucesso!");
    setJogoId("");
    setPlacarCasa("");
    setPlacarFora("");
    setTimeout(() => setSucesso(null), 2500);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <div className="card-header-icon" style={{ background: "#ffedd5" }}>
            <svg viewBox="0 0 24 24" fill="#ea580c" width="14" height="14">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <span className="card-title">Registrar Resultado</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card-body">
        <div className="form-group">
          <label className="form-label">Partida</label>
          <select
            className="form-select"
            value={jogoId}
            onChange={(e) => setJogoId(e.target.value)}
          >
            <option value="">Selecione uma partida...</option>
            {jogosPendentes.map((j) => (
              <option key={j.id} value={j.id}>
                {j.timeCasa} vs {j.timeFora}
              </option>
            ))}
          </select>
          {jogosPendentes.length === 0 && (
            <div className="alert alert-success" style={{ marginTop: 4, fontSize: 12 }}>
              Todos os resultados já foram registrados.
            </div>
          )}
        </div>

        {jogoSelecionado && (
          <div className="form-group">
            <label className="form-label">Placar Final</label>
            <div className="score-row" style={{ borderColor: "var(--orange)", background: "#1c1208" }}>
              <span className="score-team score-team-right">{jogoSelecionado.timeCasa}</span>
              <input
                type="number"
                min="0"
                className="score-num-input"
                value={placarCasa}
                onChange={(e) => setPlacarCasa(e.target.value)}
              />
              <span className="score-sep">×</span>
              <input
                type="number"
                min="0"
                className="score-num-input"
                value={placarFora}
                onChange={(e) => setPlacarFora(e.target.value)}
              />
              <span className="score-team">{jogoSelecionado.timeFora}</span>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-orange"
          disabled={!jogoId || placarCasa === "" || placarFora === ""}
        >
          Confirmar Resultado
        </button>

        {sucesso && <div className="alert alert-success">{sucesso}</div>}
      </form>
    </div>
  );
}
