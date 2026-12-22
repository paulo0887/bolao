import { useState } from "react";
import Mensagem from "./Mensagem";
import CamposPlacar from "./CamposPlacar";
import { formatarData } from "../datas";

export default function ResultadoJogo({ jogos, onRegistrarResultado }) {
  const [jogoId, setJogoId] = useState("");
  const [placarCasa, setPlacarCasa] = useState("");
  const [placarFora, setPlacarFora] = useState("");
  const [sucesso, setSucesso] = useState(null);
  const [erro, setErro] = useState(null);

  const jogosPendentes = jogos.filter((j) => !j.resultado);
  const jogoSelecionado = jogosPendentes.find((j) => j.id === Number(jogoId));

  const handleSubmit = (e) => {
    e.preventDefault();
    const falha = onRegistrarResultado({
      jogoId: Number(jogoId),
      placarCasa,
      placarFora,
    });
    setErro(falha);
    if (falha) return;

    setSucesso("Resultado registrado!");
    setJogoId("");
    setPlacarCasa("");
    setPlacarFora("");
    setTimeout(() => setSucesso(null), 2500);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Registrar resultado</h2>
      </div>

      <form onSubmit={handleSubmit} className="card-body" noValidate>
        <div className="form-group">
          <label className="form-label">Partida</label>
          <select
            className="form-select"
            aria-label="Partida"
            value={jogoId}
            onChange={(e) => setJogoId(e.target.value)}
          >
            <option value="">Selecione uma partida...</option>
            {jogosPendentes.map((j) => (
              <option key={j.id} value={j.id}>
                {j.timeCasa} × {j.timeFora}{j.data ? ` (${formatarData(j.data)})` : ""}
              </option>
            ))}
          </select>
          {jogosPendentes.length === 0 && (
            <span className="dica">{jogos.length === 0 ? "Cadastre uma partida primeiro." : "Todos os resultados já foram registrados."}</span>
          )}
        </div>

        {jogoSelecionado && (
          <div className="form-group">
            <label className="form-label">Placar final</label>
            <div className="score-row">
              <CamposPlacar
                jogo={jogoSelecionado}
                casa={placarCasa}
                fora={placarFora}
                onCasa={setPlacarCasa}
                onFora={setPlacarFora}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn"
          disabled={!jogoId || placarCasa === "" || placarFora === ""}
        >
          Confirmar resultado
        </button>

        {erro && <Mensagem tipo="error">{erro}</Mensagem>}
        {sucesso && <Mensagem tipo="success">{sucesso}</Mensagem>}
      </form>
    </div>
  );
}
