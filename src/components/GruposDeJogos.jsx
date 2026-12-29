import { AnimatePresence } from "motion/react";
import { LIGAS, nomeDaLiga } from "../ligas";

const ORDEM = [...LIGAS.map((l) => l.id), undefined]; // jogos cadastrados à mão por último

// Uma seção por dia e, dentro dela, uma lista por liga. `children` desenha cada jogo.
export default function GruposDeJogos({ grupos, children }) {
  return grupos.map((g) => (
    <section key={g.dia} className="grupo">
      <div className="grupo-topo">
        <h2>{g.titulo}</h2>
        <span>{g.detalhe}</span>
      </div>
      {ORDEM.map((liga) => ({ liga, jogos: g.jogos.filter((j) => (j.liga ?? undefined) === liga) }))
        .filter(({ jogos }) => jogos.length > 0)
        .map(({ liga, jogos }) => (
          <div key={liga ?? "outros"} className="liga">
            {(liga || jogos.length < g.jogos.length) && <h3>{nomeDaLiga(liga)}</h3>}
            <ul className="jogos">
              <AnimatePresence initial={false}>{jogos.map(children)}</AnimatePresence>
            </ul>
          </div>
        ))}
    </section>
  ));
}
