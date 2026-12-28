import { useState } from "react";
import { AnimatePresence } from "motion/react";
import LinhaJogo from "./LinhaJogo";
import { agruparPorDia } from "../datas";
import { listarParticipantes } from "../regras";

const contar = (n) => `${n} jogo${n !== 1 ? "s" : ""}`;

export default function PaginaJogos({ dados, onAbrir, onExcluir, onDesfazer }) {
  const [diaEscolhido, setDia] = useState(null); // null = todos
  const { jogos, palpites, cores } = dados;

  if (jogos.length === 0) {
    return (
      <div className="convite">
        <h2>Comece pelo primeiro jogo</h2>
        <p>Cadastre uma partida e anote os palpites da turma. Quando o jogo acabar, lance o resultado e a classificação se atualiza.</p>
        <button type="button" className="botao" onClick={() => onAbrir("partida")}>Cadastrar partida</button>
      </div>
    );
  }

  const grupos = agruparPorDia(jogos);
  const dia = grupos.some((g) => g.dia === diaEscolhido) ? diaEscolhido : null;
  const participantes = listarParticipantes(palpites);
  const opcoes = [{ dia: null, curto: "Todos", jogos }, ...grupos];

  return (
    <>
      <div className="dias" role="group" aria-label="Mostrar jogos de">
        {opcoes.map((g) => (
          <button key={g.dia} type="button" aria-pressed={g.dia === dia} onClick={() => setDia(g.dia)}>
            {g.curto}<small>{contar(g.jogos.length)}</small>
          </button>
        ))}
      </div>

      {grupos.filter((g) => dia === null || g.dia === dia).map((g) => (
        <section key={g.dia} className="grupo">
          <div className="grupo-topo">
            <h2>{g.titulo}</h2>
            <span>{g.detalhe}</span>
          </div>
          <ul className="jogos">
            <AnimatePresence initial={false}>
              {g.jogos.map((jogo) => (
                <LinhaJogo
                  key={jogo.id}
                  jogo={jogo}
                  palpites={palpites}
                  participantes={participantes}
                  cores={cores}
                  onAbrir={onAbrir}
                  onExcluir={onExcluir}
                  onDesfazer={onDesfazer}
                />
              ))}
            </AnimatePresence>
          </ul>
        </section>
      ))}
    </>
  );
}
