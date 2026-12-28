import { useState } from "react";
import FiltroLigas from "./FiltroLigas";
import GruposDeJogos from "./GruposDeJogos";
import LinhaJogo from "./LinhaJogo";
import { nomeDaLiga } from "../ligas";
import { listarParticipantes } from "../regras";
import { useJogosVisiveis } from "../useJogosVisiveis";

const contar = (n) => `${n} jogo${n !== 1 ? "s" : ""}`;

export default function PaginaJogos({ dados, agora, buscando, onAbrir, onExcluir, onDesfazer }) {
  const [diaEscolhido, setDia] = useState(null); // null = todos
  const { jogos, palpites, cores, ligas } = dados;
  const { liga, setLiga, grupos, verFuturos, verPassados } = useJogosVisiveis(jogos, agora);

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

  const dia = grupos.some((g) => g.dia === diaEscolhido) ? diaEscolhido : null;
  const participantes = listarParticipantes(palpites);
  const ontem = grupos.filter((g) => g.distancia === -1);
  const opcoes = [
    { dia: null, curto: "Todos", jogos: grupos.flatMap((g) => g.jogos) },
    ...ontem,
    ...grupos.filter((g) => !ontem.includes(g)),
  ];
  const semJogos = ligas.filter((id) => !jogos.some((j) => j.liga === id));

  return (
    <>
      <FiltroLigas jogos={jogos} valor={liga} onMudar={setLiga} />

      <div className="dias" role="group" aria-label="Mostrar jogos de">
        {opcoes.map((g) => (
          <button key={g.dia} type="button" aria-pressed={g.dia === dia} onClick={() => setDia(g.dia)}>
            {g.curto}<small>{contar(g.jogos.length)}</small>
          </button>
        ))}
      </div>

      <GruposDeJogos grupos={grupos.filter((g) => dia === null || g.dia === dia)}>
        {(jogo) => (
          <LinhaJogo
            key={jogo.id}
            jogo={jogo}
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
      </GruposDeJogos>

      {dia === null && (verFuturos || verPassados) && (
        <div className="ver-mais">
          {verFuturos && <button type="button" className="botao-contorno" onClick={verFuturos}>Ver mais dias à frente</button>}
          {verPassados && <button type="button" className="botao-contorno" onClick={verPassados}>Ver jogos mais antigos</button>}
        </div>
      )}

      {!buscando && semJogos.length > 0 && (
        <p className="nota">Ainda sem próximos jogos: {semJogos.map(nomeDaLiga).join(", ")}. Eles entram aqui quando a tabela sair.</p>
      )}
    </>
  );
}
