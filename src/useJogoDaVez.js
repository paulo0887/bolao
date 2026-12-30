import { useState } from 'react'
import { chaveDe } from './online/conversao'
import { useJogosVisiveis } from './useJogosVisiveis'
import { jogoDeAbertura } from './vez'

// Qual jogo está na tela e como ir para outro. A escolha fica guardada pela chave, porque a lista muda sozinha.
export function useJogoDaVez(jogos, faltam, agora) {
  const { liga, setLiga, proximos, anteriores, verFuturos, verPassados } = useJogosVisiveis(jogos, agora)
  const [{ chave, sentido }, setVez] = useState({ chave: null, sentido: 0 })

  const dias = [...[...anteriores].reverse(), ...proximos]
  const fila = dias.flatMap((d) => d.jogos)
  let i = fila.findIndex((j) => chaveDe(j) === chave)
  if (i < 0 && fila.length > 0) {
    // Primeira vez, ou o jogo saiu da lista (excluído ou de outra liga).
    const abertura = jogoDeAbertura(fila, faltam, agora)
    i = fila.indexOf(abertura)
    setVez({ chave: chaveDe(abertura), sentido: 0 })
  }

  const ir = (jogo) => {
    if (!jogo || jogo === fila[i]) return
    if (!fila.includes(jogo)) setLiga(null) // estava escondido pelo filtro
    setVez({ chave: chaveDe(jogo), sentido: fila.indexOf(jogo) < i ? -1 : 1 })
  }

  return {
    jogo: fila[i], sentido, ir, fila, dias, liga, setLiga, verFuturos, verPassados,
    dia: dias.find((d) => d.jogos.includes(fila[i])),
    anterior: fila[i - 1],
    seguinte: fila[i + 1],
  }
}
