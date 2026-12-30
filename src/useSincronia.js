import { useCallback, useEffect, useRef, useState } from 'react'
import { buscarJogos } from './fonte'
import { palpiteFechado } from './regras'
import { esperandoResultado, juntarJogos, montarPedidos } from './sincronizar'

const MINUTO = 60000
const ENTRE_COMPLETAS = 30 * MINUTO
const ENTRE_PARCIAIS = MINUTO

// Mantém os jogos das ligas em dia: ao abrir, ao trocar de ligas e, com a página à vista,
// a cada 30 minutos (ou 1, quando há jogo com palpites acontecendo).
// `aoVivo` traz o placar do momento de cada jogo: { externo: { placarCasa, placarFora, tempo } }.
export function useSincronia({ ligas, ler, gravar }) {
  const [buscando, setBuscando] = useState(0)
  const [falhou, setFalhou] = useState(false)
  const [aoVivo, setAoVivo] = useState({})
  const ultima = useRef({ completa: 0, parcial: 0 })

  const sincronizar = useCallback(async (completo) => {
    const pedidos = montarPedidos(ler(), completo)
    const agora = Date.now()
    ultima.current = { completa: completo ? agora : ultima.current.completa, parcial: agora }
    if (pedidos.length === 0) return setFalhou(false)

    setBuscando((n) => n + 1)
    const precisam90 = new Set(esperandoResultado(ler()).map((j) => j.externo))
    const { jogos, falhas } = await buscarJogos(pedidos, precisam90)
    setAoVivo((antes) => ({ ...antes, ...Object.fromEntries(jogos.map((j) => [j.externo, j.aoVivo])) }))
    const inteiras = completo ? pedidos.map((p) => p.liga).filter((l) => !falhas.has(l)) : []
    // Lê os dados de novo: alguém pode ter palpitado enquanto a busca acontecia.
    const antes = ler()
    const { dados } = juntarJogos(antes, jogos, new Set(inteiras))
    if (JSON.stringify(dados) !== JSON.stringify(antes)) gravar(dados)
    setFalhou(falhas.size > 0)
    setBuscando((n) => n - 1)
  }, [ler, gravar])

  const chave = ligas.join()
  useEffect(() => {
    const espera = setTimeout(() => sincronizar(true), 0)
    return () => clearTimeout(espera)
  }, [chave, sincronizar])

  useEffect(() => {
    const conferir = () => {
      if (document.hidden) return
      const { completa, parcial } = ultima.current
      if (Date.now() - completa >= ENTRE_COMPLETAS) sincronizar(true)
      else if (
        Date.now() - parcial >= ENTRE_PARCIAIS &&
        esperandoResultado(ler()).some((j) => j.situacao !== 'cancelado' && palpiteFechado(j))
      ) sincronizar(false)
    }
    const relogio = setInterval(conferir, MINUTO / 2)
    document.addEventListener('visibilitychange', conferir)
    return () => {
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', conferir)
    }
  }, [ler, sincronizar])

  return { buscando: buscando > 0, falhou, aoVivo, sincronizar }
}
