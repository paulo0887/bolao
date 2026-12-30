import * as motion from "motion/react-client";
import { LegendaPontos } from "./ComoFunciona";
import Disco from "./Disco";
import Forma from "./Forma";

export default function Classificacao({ ranking, uid }) {
  // O destaque grande é de um líder só; quem divide a ponta aparece com a mesma posição.
  const naPonta = ranking.filter((p) => p.posicao === 1 && p.pontos > 0).length;

  return (
    <section className="classificacao">
      <h2>Classificação</h2>

      {ranking.length === 0 ? (
        <p className="vazio">Quem palpitar aparece aqui.</p>
      ) : (
        <ol>
          {ranking.map((pessoa) => {
            const ponta = pessoa.posicao === 1 && pessoa.pontos > 0;
            return (
              <motion.li
                key={pessoa.chave}
                layout="position"
                transition={{ type: "spring", stiffness: 350, damping: 32 }}
                className={ponta && naPonta === 1 ? "lider" : uid && pessoa.chave === uid ? "eu" : ""}
              >
                <Disco chave={pessoa.chave}>{pessoa.posicao}</Disco>
                <span className="nome">{pessoa.participante}{uid && pessoa.chave === uid && " (você)"}</span>
                <Forma pontos={pessoa.forma.slice(-5)} />
                <span className="pontos"><b>{pessoa.pontos}</b> {pessoa.pontos === 1 ? "pt" : "pts"}</span>
              </motion.li>
            );
          })}
        </ol>
      )}

      <LegendaPontos />
    </section>
  );
}
