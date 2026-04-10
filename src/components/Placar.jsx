export default function Placar({ palpites, calcularPontos }) {
  const ranking = Object.values(
    palpites.reduce((acc, p) => {
      const pts = calcularPontos(p) ?? 0;
      if (!acc[p.participante]) {
        acc[p.participante] = { participante: p.participante, pontos: 0, palpites: 0, exatos: 0, vencedores: 0 };
      }
      acc[p.participante].pontos += pts;
      acc[p.participante].palpites += 1;
      if (pts === 3) acc[p.participante].exatos += 1;
      if (pts === 1) acc[p.participante].vencedores += 1;
      return acc;
    }, {})
  ).sort((a, b) => b.pontos - a.pontos || b.exatos - a.exatos);

  const avatarCls = ["av-gold", "av-silver", "av-bronze"];
  const itemCls   = ["rank-item-1", "rank-item-2", "rank-item-3"];
  const ptsCls    = ["pts-gold", "pts-silver", "pts-bronze", "pts-other"];

  return (
    <div className="placar-wrapper">
      <div className="sidebar-section-title">
        <div className="sidebar-icon">
          <svg viewBox="0 0 24 24" fill="white" width="11" height="11">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
        Placar Geral
      </div>

      {ranking.length === 0 ? (
        <div className="empty-state" style={{ padding: "32px 0" }}>
          Nenhum palpite ainda.
        </div>
      ) : (
        <ul>
          {ranking.map((jogador, idx) => (
            <li key={jogador.participante} className={`rank-item ${itemCls[idx] ?? ""}`}>
              <span className="rank-pos">{idx + 1}</span>
              <div className={`rank-avatar ${avatarCls[idx] ?? "av-default"}`}>
                {jogador.participante?.[0] ?? "?"}
              </div>
              <div className="rank-info">
                <div className="rank-name">{jogador.participante}</div>
                <div className="rank-sub">{jogador.palpites} palpite{jogador.palpites !== 1 ? "s" : ""}</div>
              </div>
              <div className="rank-pts-block">
                <div className={`rank-pts-num ${ptsCls[idx] ?? ptsCls[3]}`}>{jogador.pontos}</div>
                <div className="rank-pts-label">pts</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="legend">
        <div className="legend-row">
          <span>Placar exato</span>
          <span className="legend-val">3 pts</span>
        </div>
        <div className="legend-row">
          <span>Vencedor certo</span>
          <span className="legend-val">1 pt</span>
        </div>
        <div className="legend-row">
          <span>Errado</span>
          <span className="legend-val">0 pts</span>
        </div>
      </div>
    </div>
  );
}
