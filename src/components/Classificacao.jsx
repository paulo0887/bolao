import * as motion from "motion/react-client";
import Forma from "./Forma";

export default function Classificacao({ ranking, uid }) {
  return (
    <section className="classificacao">
      <h2>Classificação</h2>

      {ranking.length === 0 ? (
        <p className="vazio">Quem palpitar aparece aqui.</p>
      ) : (
        <ol>
          {ranking.map((pessoa) => {
            const lider = pessoa.posicao === 1 && pessoa.pontos > 0;
            return (
              <motion.li
                key={pessoa.chave}
                layout="position"
                transition={{ type: "spring", stiffness: 350, damping: 32 }}
                className={lider ? "lider" : ""}
              >
                <span className="posicao">{pessoa.posicao}</span>
                <span className="nome">{pessoa.participante}{uid && pessoa.chave === uid && " (você)"}</span>
                <Forma pontos={pessoa.forma.slice(-5)} />
                <span className="pontos"><b>{pessoa.pontos}</b> {pessoa.pontos === 1 ? "pt" : "pts"}</span>
              </motion.li>
            );
          })}
        </ol>
      )}

      <ul className="legenda">
        <li><span className="forma"><i className="exato" /></span>Placar exato, 3 pontos</li>
        <li><span className="forma"><i className="certo" /></span>Vencedor ou empate, 1 ponto</li>
        <li><span className="forma"><i className="errou" /></span>Errou, 0 ponto</li>
      </ul>
    </section>
  );
}
