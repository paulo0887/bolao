import { useEffect, useMemo, useRef, useState } from 'react'
import { palpiteFechado } from '../regras'
import { buscarPalpites, observarBolao } from './banco'
import { chaveDe, doBanco, ligaDe, montarDados } from './conversao'

const PEDACOS = ['bolao', 'participantes', 'marcas', 'ligas', 'meus']
const EM_PARALELO = 6

// Palpites de jogos já começados não mudam mais: ficam guardados no aparelho para não ler de novo.
const chaveCache = (id, uid) => `bolao:online:${id}:${uid}`
function lerCache(id, uid) {
  try {
    const { revelados, placares } = JSON.parse(localStorage.getItem(chaveCache(id, uid)))
    return { revelados, placares }
  } catch {
    return { revelados: {}, placares: {} }
  }
}
function gravarCache(id, uid, cache) {
  try {
    localStorage.setItem(chaveCache(id, uid), JSON.stringify(cache))
  } catch { /* sem espaço: só lê de novo na próxima vez */ }
}

// Situação de um bolão ao vivo: { estado: 'carregando' | 'pronto' | 'apagado' | 'fora' | 'erro', ... }
export function useBolao(id, uid, agora) {
  const [partes, setPartes] = useState({})
  const [falha, setFalha] = useState(null)
  const [cache, setCache] = useState(() => lerCache(id, uid))
  const buscando = useRef(new Set())
  const pronto = PEDACOS.every((p) => p in partes)

  useEffect(() => observarBolao(
    id, uid,
    (pedaco) => setPartes((antes) => ({ ...antes, ...pedaco })),
    (erro) => setFalha(!erro || erro.code === 'permission-denied' ? 'fora' : 'erro'),
  ), [id, uid])

  // Quando um jogo começa, busca uma vez os palpites de todos.
  const { ligas, marcas } = partes
  useEffect(() => {
    if (!pronto) return
    const comPalpite = new Set(Object.values(marcas).flat())
    const fila = doBanco(ligas).filter((j) => {
      const chave = chaveDe(j)
      return (
        palpiteFechado(j, agora) && comPalpite.has(chave) && !buscando.current.has(chave) &&
        cache.revelados[chave]?.fecha !== j.fecha
      )
    })
    if (fila.length === 0) return
    fila.forEach((j) => buscando.current.add(chaveDe(j)))
    const trabalhar = async () => {
      for (let jogo = fila.shift(); jogo; jogo = fila.shift()) {
        const chave = chaveDe(jogo)
        try {
          const palpites = await buscarPalpites(id, ligaDe(jogo), chave)
          setCache((c) => ({ ...c, revelados: { ...c.revelados, [chave]: { fecha: jogo.fecha, palpites } } }))
        } catch { /* o relógio daqui pode estar adiantado: tenta de novo em 30 segundos */ }
        buscando.current.delete(chave)
      }
    }
    for (let i = 0; i < EM_PARALELO; i++) trabalhar()
  }, [id, pronto, ligas, marcas, agora, cache.revelados])

  useEffect(() => gravarCache(id, uid, cache), [id, uid, cache])

  const dados = useMemo(
    () => (pronto ? montarDados({ ...partes, ...cache, uid, agora }) : null),
    [pronto, partes, cache, uid, agora]
  )

  return {
    ...partes,
    dados,
    estado: falha ?? (partes.bolao?.apagado ? 'apagado' : pronto ? 'pronto' : 'carregando'),
    guardarPlacares: (placares) => setCache((c) => ({ ...c, placares: { ...c.placares, ...placares } })),
  }
}
