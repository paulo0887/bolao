import { useState } from 'react'
import { agruparPorDia } from './datas'

const DIAS = 5

// Com as ligas são centenas de jogos: filtra por liga e mostra poucos dias de cada vez.
export function useJogosVisiveis(jogos, agora) {
  const [ligaEscolhida, setLiga] = useState(null)
  const [futuros, setFuturos] = useState(DIAS)
  const [passados, setPassados] = useState(DIAS)

  const liga = jogos.some((j) => j.liga === ligaEscolhida) ? ligaEscolhida : null
  const todos = agruparPorDia(liga ? jogos.filter((j) => j.liga === liga) : jogos, agora)
  const separar = (teste) => todos.filter((g) => teste(g.distancia))
  const frente = separar((d) => d !== null && d >= 0)
  const semData = separar((d) => d === null)
  const tras = separar((d) => d !== null && d < 0)

  return {
    liga,
    setLiga,
    grupos: [...frente.slice(0, futuros), ...semData, ...tras.slice(0, passados)],
    proximos: [...frente.slice(0, futuros), ...semData],
    anteriores: tras.slice(0, passados), // do mais recente para o mais antigo
    totalProximos: [...frente, ...semData].reduce((total, g) => total + g.jogos.length, 0),
    verFuturos: frente.length > futuros ? () => setFuturos(futuros + DIAS) : null,
    verPassados: tras.length > passados ? () => setPassados(passados + DIAS) : null,
  }
}
