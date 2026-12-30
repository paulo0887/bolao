import LinhaJogo from "./LinhaJogo";
import ListaDias from "./ListaDias";
import { nomeDaLiga } from "../ligas";
import { listarParticipantes } from "../regras";

export default function PaginaJogos({ dados, aoVivo, agora, buscando, onAbrir, onExcluir, onDesfazer }) {
  const { jogos, palpites, cores, ligas } = dados;

  if (jogos.length === 0) {
    if (buscando) return <p className="convite" role="status">Buscando os jogos das suas ligas…</p>;
    return (
      <div className="convite">
        <h2>{ligas.length ? "Suas ligas ainda não têm próximos jogos" : "Escolha as ligas do bolão"}</h2>
        <p>
          {ligas.length
            ? "Assim que a tabela sair, os jogos aparecem aqui. Enquanto isso, você pode escolher outras ligas."
            : "Os jogos aparecem com data e hora, e a turma só dá os palpites. Quando a partida acaba, o resultado entra sozinho e a classificação se atualiza."}
        </p>
        <div className="rodape-janela">
          <button type="button" className="botao" onClick={() => onAbrir("ligas")}>Escolher ligas</button>
          <button type="button" className="botao-contorno" onClick={() => onAbrir("partida")}>Cadastrar outro jogo</button>
        </div>
      </div>
    );
  }

  const participantes = listarParticipantes(palpites);
  const semJogos = ligas.filter((id) => !jogos.some((j) => j.liga === id));

  return (
    <>
      <ListaDias jogos={jogos} agora={agora}>
        {(jogo) => (
          <LinhaJogo
            key={jogo.id}
            jogo={jogo}
            aoVivo={aoVivo[jogo.externo]}
            agora={agora}
            seguida={ligas.includes(jogo.liga)}
            palpites={palpites}
            participantes={participantes}
            cores={cores}
            onAbrir={onAbrir}
            onExcluir={onExcluir}
            onDesfazer={onDesfazer}
          />
        )}
      </ListaDias>

      {!buscando && semJogos.length > 0 && (
        <p className="nota">Ainda sem próximos jogos: {semJogos.map(nomeDaLiga).join(", ")}. Eles entram aqui quando a tabela sair.</p>
      )}
    </>
  );
}
