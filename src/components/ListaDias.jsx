import { useLayoutEffect, useRef, useState } from "react";
import FiltroLigas from "./FiltroLigas";
import GruposDeJogos from "./GruposDeJogos";
import { useJogosVisiveis } from "../useJogosVisiveis";

const PROXIMOS = null;
const ESPIADA = 32; // quanto do dia anterior aparece à esquerda, para mostrar que a faixa rola

const contar = (n) => `${n} jogo${n !== 1 ? "s" : ""}`;

// Filtro de ligas, seletor de dias (do mais antigo ao mais distante) e os jogos. `children` desenha cada jogo.
export default function ListaDias({ jogos, agora, children }) {
  const [diaEscolhido, setDia] = useState(PROXIMOS);
  const faixa = useRef(null);
  const { liga, setLiga, grupos, proximos, anteriores, totalProximos, verFuturos, verPassados } = useJogosVisiveis(jogos, agora);

  // Sem nenhum jogo à frente, abre no último dia que teve jogos.
  const padrao = proximos.length ? PROXIMOS : anteriores[0]?.dia;
  const dia = grupos.some((g) => g.dia === diaEscolhido) ? diaEscolhido : padrao;
  const opcoes = [
    ...[...anteriores].reverse(),
    ...(proximos.length ? [{ dia: PROXIMOS, curto: "Próximos", total: totalProximos }] : []),
    ...proximos,
  ];

  useLayoutEffect(() => {
    const [caixa, escolhido] = [faixa.current, faixa.current.querySelector("[aria-pressed='true']")];
    if (escolhido) caixa.scrollLeft += escolhido.getBoundingClientRect().left - caixa.getBoundingClientRect().left - ESPIADA;
  }, []);

  const verResultados = () => {
    setDia(anteriores[0].dia);
    requestAnimationFrame(() => faixa.current?.querySelector("[aria-pressed='true']")?.scrollIntoView({ block: "center", inline: "center" }));
  };

  return (
    <>
      <div className="faixas">
        <FiltroLigas jogos={jogos} valor={liga} onMudar={setLiga} />
        <div ref={faixa} className="dias" role="group" aria-label="Mostrar jogos de">
          {verPassados && <button type="button" onClick={verPassados}>Mais<small>antigos</small></button>}
          {opcoes.map((g) => (
            <button key={g.dia} type="button" aria-pressed={g.dia === dia} onClick={() => setDia(g.dia)}>
              {g.curto}<small>{contar(g.total ?? g.jogos.length)}</small>
            </button>
          ))}
        </div>
      </div>
      <GruposDeJogos grupos={dia === PROXIMOS ? proximos : grupos.filter((g) => g.dia === dia)}>{children}</GruposDeJogos>
      {dia === PROXIMOS && (verFuturos || anteriores.length > 0) && (
        <div className="ver-mais">
          {verFuturos && <button type="button" className="botao-contorno" onClick={verFuturos}>Ver mais dias à frente</button>}
          {anteriores.length > 0 && <button type="button" className="botao-contorno" onClick={verResultados}>Ver últimos resultados</button>}
        </div>
      )}
    </>
  );
}
