import { useState } from "react";
import FiltroLigas from "./FiltroLigas";
import GruposDeJogos from "./GruposDeJogos";
import { useJogosVisiveis } from "../useJogosVisiveis";

const contar = (n) => `${n} jogo${n !== 1 ? "s" : ""}`;

// Filtro de ligas, seletor de dias e os jogos de cada dia. `children` desenha cada jogo.
export default function ListaDias({ jogos, agora, children }) {
  const [diaEscolhido, setDia] = useState(null); // null = todos
  const { liga, setLiga, grupos, verFuturos, verPassados } = useJogosVisiveis(jogos, agora);

  const dia = grupos.some((g) => g.dia === diaEscolhido) ? diaEscolhido : null;
  const ontem = grupos.filter((g) => g.distancia === -1);
  const opcoes = [
    { dia: null, curto: "Todos", jogos: grupos.flatMap((g) => g.jogos) },
    ...ontem,
    ...grupos.filter((g) => !ontem.includes(g)),
  ];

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
      <GruposDeJogos grupos={grupos.filter((g) => dia === null || g.dia === dia)}>{children}</GruposDeJogos>
      {dia === null && (verFuturos || verPassados) && (
        <div className="ver-mais">
          {verFuturos && <button type="button" className="botao-contorno" onClick={verFuturos}>Ver mais dias à frente</button>}
          {verPassados && <button type="button" className="botao-contorno" onClick={verPassados}>Ver jogos mais antigos</button>}
        </div>
      )}
    </>
  );
}
