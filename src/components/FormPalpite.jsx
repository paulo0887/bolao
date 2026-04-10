import { useState } from "react";

export default function FormPalpite({ jogos, adicionarPalpite }) {
  const [participante, setParticipante] = useState("");
  const [jogoId, setJogoId] = useState("");
  const [placarCasa, setPlacarCasa] = useState("");
  const [placarFora, setPlacarFora] = useState("");
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);

  const jogosPendentes = jogos.filter((j) => !j.resultado);
  const jogoSelecionado = jogos.find((j) => j.id === Number(jogoId));

  const handleSubmit = (e) => {
    e.preventDefault();
    setErro(null);

    if (!participante.trim() || !jogoId || placarCasa === "" || placarFora === "") {
      setErro("Preencha todos os campos.");
      return;
    }

    const resultado = adicionarPalpite({
      participante: participante.trim(),
      jogoId: Number(jogoId),
      placarCasa: Number(placarCasa),
      placarFora: Number(placarFora),
    });

    if (resultado?.erro) {
      setErro(resultado.erro);
      return;
    }

    setSucesso(`Palpite de ${participante.trim()} registrado!`);
    setParticipante("");
    setJogoId("");
    setPlacarCasa("");
    setPlacarFora("");
    setTimeout(() => setSucesso(null), 2500);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <div className="card-header-icon" style={{ background: "#ede9fe" }}>
            <svg viewBox="0 0 24 24" fill="#7c3aed" width="14" height="14">
              <path d="M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#7c3aed" strokeWidth="1.5" fill="none" />
            </svg>
          </div>
          <span className="card-title">Registrar Palpite</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card-body">
        <div className="form-group">
          <label className="form-label">Participante</label>
          <input
            type="text"
            className="form-input"
            value={participante}
            onChange={(e) => setParticipante(e.target.value)}
            placeholder="Nome do participante"
          />
        </div>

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
            <span className="alert alert-error" style={{ marginTop: 4, fontSize: 12 }}>
              Nenhuma partida pendente disponível.
            </span>
          )}
        </div>

        {jogoSelecionado && (
          <div className="form-group">
            <label className="form-label">Placar Estimado</label>
            <div className="score-row">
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

        <button type="submit" className="btn btn-violet">
          Enviar Palpite
        </button>

        {erro && <div className="alert alert-error">{erro}</div>}
        {sucesso && <div className="alert alert-success">{sucesso}</div>}
      </form>
    </div>
  );
}
