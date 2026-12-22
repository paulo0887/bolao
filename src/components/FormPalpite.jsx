import { useState } from "react";
import Mensagem from "./Mensagem";
import CamposPlacar from "./CamposPlacar";
import { formatarData } from "../datas";

export default function FormPalpite({ jogos, adicionarPalpite }) {
  const [participante, setParticipante] = useState("");
  const [jogoId, setJogoId] = useState("");
  const [placarCasa, setPlacarCasa] = useState("");
  const [placarFora, setPlacarFora] = useState("");
  const [erro, setErro] = useState(null);
  const [sucesso, setSucesso] = useState(null);

  const jogosPendentes = jogos.filter((j) => !j.resultado);
  const jogoSelecionado = jogosPendentes.find((j) => j.id === Number(jogoId));

  const handleSubmit = (e) => {
    e.preventDefault();
    const falha = adicionarPalpite({
      participante,
      jogoId: Number(jogoId),
      placarCasa,
      placarFora,
    });
    setErro(falha);
    if (falha) return;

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
        <h2 className="card-title">Registrar palpite</h2>
      </div>

      <form onSubmit={handleSubmit} className="card-body" noValidate>
        <div className="form-group">
          <label className="form-label">Participante</label>
          <input
            type="text"
            className="form-input"
            value={participante}
            onChange={(e) => setParticipante(e.target.value)}
            aria-label="Participante"
            placeholder="Nome do participante"
          />
        </div>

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
            <span className="dica">Nenhuma partida aberta. Cadastre uma na aba Partidas.</span>
          )}
        </div>

        {jogoSelecionado && (
          <div className="form-group">
            <label className="form-label">Placar do palpite</label>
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

        <button type="submit" className="btn">
          Enviar palpite
        </button>

        {erro && <Mensagem tipo="error">{erro}</Mensagem>}
        {sucesso && <Mensagem tipo="success">{sucesso}</Mensagem>}
      </form>
    </div>
  );
}
