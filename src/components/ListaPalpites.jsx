import { useState } from "react";

export default function ListaPalpites({ palpites, jogos, calcularPontos, deletarPalpite, editarPalpite }) {
  const [editandoIdx, setEditandoIdx] = useState(null);
  const [placarCasaEdit, setPlacarCasaEdit] = useState("");
  const [placarForaEdit, setPlacarForaEdit] = useState("");

  const getJogo = (jogoId) => jogos.find((j) => j.id === jogoId);

  const iniciarEdicao = (idx, palpite) => {
    setEditandoIdx(idx);
    setPlacarCasaEdit(palpite.placarCasa);
    setPlacarForaEdit(palpite.placarFora);
  };

  const salvarEdicao = (idx, palpite) => {
    editarPalpite(idx, { ...palpite, placarCasa: Number(placarCasaEdit), placarFora: Number(placarForaEdit) });
    setEditandoIdx(null);
  };

  const badgePontos = (pontos) => {
    if (pontos === 3) return { label: "Placar exato · 3 pts", cls: "pts-3" };
    if (pontos === 1) return { label: "Vencedor certo · 1 pt", cls: "pts-1" };
    if (pontos === 0) return { label: "0 pts", cls: "pts-0" };
    return null;
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <div className="card-header-icon" style={{ background: "#ede9fe" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" width="14" height="14">
              <path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </div>
          <span className="card-title">Palpites</span>
        </div>
        <span className="badge badge-violet">
          {palpites.length} palpite{palpites.length !== 1 ? "s" : ""}
        </span>
      </div>

      {palpites.length === 0 ? (
        <div className="empty-state">Nenhum palpite registrado ainda.</div>
      ) : (
        <ul>
          {palpites.map((palpite, idx) => {
            const jogo = getJogo(palpite.jogoId);
            const pontos = calcularPontos(palpite);
            const badge = badgePontos(pontos);
            const editando = editandoIdx === idx;
            const canEdit = jogo && !jogo.resultado;

            return (
              <li key={idx} className="palpite-item">
                <div className="palpite-top">
                  <div className="palpite-left">
                    <div className="avatar">{palpite.participante?.[0] ?? "?"}</div>
                    <span className="palpite-name">{palpite.participante}</span>
                  </div>
                  <div className="palpite-right">
                    {badge && (
                      <span className={`badge-pts ${badge.cls}`}>{badge.label}</span>
                    )}
                    {canEdit && (
                      <>
                        <button
                          className="btn-sm"
                          onClick={() => editando ? salvarEdicao(idx, palpite) : iniciarEdicao(idx, palpite)}
                        >
                          {editando ? "Salvar" : "Editar"}
                        </button>
                        <button
                          className="btn-sm btn-sm-danger"
                          onClick={() => deletarPalpite(idx)}
                        >
                          Remover
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {jogo && (
                  <div className="palpite-score">
                    <span className="score-team score-team-right" style={{ fontSize: 12 }}>{jogo.timeCasa}</span>

                    {editando ? (
                      <>
                        <input
                          type="number"
                          min="0"
                          className="score-num-input"
                          value={placarCasaEdit}
                          onChange={(e) => setPlacarCasaEdit(e.target.value)}
                        />
                        <span className="score-sep">×</span>
                        <input
                          type="number"
                          min="0"
                          className="score-num-input"
                          value={placarForaEdit}
                          onChange={(e) => setPlacarForaEdit(e.target.value)}
                        />
                      </>
                    ) : (
                      <>
                        <span className="score-pill score-pill-violet">{palpite.placarCasa}</span>
                        <span className="score-sep">×</span>
                        <span className="score-pill score-pill-violet">{palpite.placarFora}</span>
                      </>
                    )}

                    <span className="score-team" style={{ fontSize: 12 }}>{jogo.timeFora}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
