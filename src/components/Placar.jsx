import * as motion from "motion/react-client";

const MEDALHAS = ["ouro", "prata", "bronze"];
const plural = (n, palavra) => `${n} ${palavra}${n !== 1 ? "s" : ""}`;

export default function Placar({ ranking }) {
  return (
    <div className="placar-wrapper">
      <h2 className="card-title">Placar geral</h2>

      {ranking.length === 0 ? (
        <div className="empty-state">O placar aparece aqui quando houver palpites.</div>
      ) : (
        <ol className="ranking">
          {ranking.map((jogador, idx) => {
            // Sem pontos ainda não há líder para destacar.
            const medalha = jogador.pontos > 0 ? MEDALHAS[idx] ?? "" : "";
            return (
              <motion.li
                key={jogador.chave}
                layout="position"
                transition={{ type: "spring", stiffness: 350, damping: 32 }}
                className={`rank-item ${medalha}`}
              >
                <span className="rank-pos">{idx + 1}</span>
                <div className="rank-info">
                  <div className="rank-name">{jogador.participante}</div>
                  <div className="rank-sub">
                    {plural(jogador.palpites, "palpite")}
                    {jogador.exatos > 0 && `, ${plural(jogador.exatos, "exato")}`}
                  </div>
                </div>
                <div className="rank-pts">
                  <motion.span
                    key={jogador.pontos}
                    className="rank-pts-num"
                    initial={{ scale: 1.5 }}
                    animate={{ scale: 1 }}
                  >
                    {jogador.pontos}
                  </motion.span>{" "}
                  {jogador.pontos === 1 ? "pt" : "pts"}
                </div>
              </motion.li>
            );
          })}
        </ol>
      )}

      <dl className="legend">
        <div className="legend-row"><dt>Placar exato</dt><dd>3 pts</dd></div>
        <div className="legend-row"><dt>Vencedor ou empate certo</dt><dd>1 pt</dd></div>
        <div className="legend-row"><dt>Errado</dt><dd>0 pts</dd></div>
      </dl>
    </div>
  );
}
