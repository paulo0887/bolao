export default function ListaJogos({ jogos }) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-left">
          <div className="card-header-icon" style={{ background: "#dbeafe" }}>
            <svg viewBox="0 0 24 24" fill="#2563eb" width="14" height="14">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path fill="white" d="M8 2v4M16 2v4M3 10h18" stroke="white" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="card-title">Partidas Cadastradas</span>
        </div>
        <span className="badge badge-blue">
          {jogos.length} jogo{jogos.length !== 1 ? "s" : ""}
        </span>
      </div>

      {jogos.length === 0 ? (
        <div className="empty-state">Nenhuma partida cadastrada ainda.</div>
      ) : (
        <ul>
          {jogos.map((jogo, idx) => (
            <li key={jogo.id} className="game-item">
              <span className="game-num">{idx + 1}</span>

              <div className="game-teams">
                <span className="game-team game-team-home">{jogo.timeCasa}</span>
                <div className="game-score-box">
                  {jogo.resultado ? (
                    <>
                      <span className={`score-pill score-pill-done`}>{jogo.resultado.placarCasa}</span>
                      <span className="score-sep" style={{ color: "var(--text3)" }}>×</span>
                      <span className={`score-pill score-pill-done`}>{jogo.resultado.placarFora}</span>
                    </>
                  ) : (
                    <span className="vs-tag">VS</span>
                  )}
                </div>
                <span className="game-team">{jogo.timeFora}</span>
              </div>

              <span className={`status-dot ${jogo.resultado ? "status-done" : "status-pending"}`}>
                <span className={`dot ${jogo.resultado ? "dot-green" : "dot-amber"}`} />
                {jogo.resultado ? "Finalizado" : "Pendente"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
