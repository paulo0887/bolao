// Traduz entre o formato do banco e o formato que o resto do site usa. Sem Firebase aqui, para testar.
import { dataValida } from '../datas.js'
import { paraHoraLocal } from '../fonte.js'
import { gols, palpiteFechado } from '../regras.js'

export const OUTROS = 'outros' // jogos cadastrados à mão
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // sem 0, O, 1, I e L, que confundem

export function gerarCodigo() {
  const sorteio = crypto.getRandomValues(new Uint32Array(5))
  return `GOL-${[...sorteio].map((n) => LETRAS[n % LETRAS.length]).join('')}`
}

// Aceita o código com ou sem o começo, em minúsculas, ou o convite inteiro colado.
export function lerCodigo(texto) {
  const limpo = texto.toUpperCase()
  const final = limpo.match(/GOL[\s-]*([A-Z0-9]{5})(?![A-Z0-9])/)?.[1] ?? limpo.trim().match(/^[A-Z0-9]{5}$/)?.[0]
  return final ? `GOL-${final}` : null
}

export const chaveDe = (jogo) => jogo.externo ?? String(jogo.id)
export const ligaDe = (jogo) => jogo.liga ?? OUTROS

// Quando os palpites param e passam a aparecer para todos (em milissegundos), ou null se está aberto.
export function calcularFecha(jogo, agora) {
  if (jogo.liga && jogo.situacao === 'adiado') return null
  const jaFoi = Boolean(jogo.resultado) || ['andamento', 'encerrado'].includes(jogo.situacao)
  const inicio = dataValida(jogo.data)
    ? new Date(jogo.semHora ? `${jogo.data.slice(0, 10)}T23:59` : jogo.data).getTime()
    : null
  if (inicio !== null && (!jaFoi || inicio <= agora.getTime())) return inicio
  if (!jaFoi) return null
  return jogo.fecha && jogo.fecha <= agora.getTime() ? jogo.fecha : agora.getTime()
}

// [jogo] → { liga: { chave: registro } }
export function paraBanco(jogos, agora) {
  const ligas = {}
  for (const jogo of jogos) {
    const mapa = (ligas[ligaDe(jogo)] ??= {})
    mapa[chaveDe(jogo)] = {
      timeCasa: jogo.timeCasa,
      timeFora: jogo.timeFora,
      inicio: dataValida(jogo.data) ? new Date(jogo.data).getTime() : null,
      semHora: Boolean(jogo.semHora),
      situacao: jogo.situacao ?? null,
      fecha: calcularFecha(jogo, agora),
      resultado: jogo.resultado ? { placarCasa: jogo.resultado.placarCasa, placarFora: jogo.resultado.placarFora } : null,
      resultadoManual: Boolean(jogo.resultadoManual),
    }
  }
  return ligas
}

export function doBanco(ligas) {
  return Object.entries(ligas).flatMap(([liga, mapa]) =>
    Object.entries(mapa).map(([chave, { inicio, ...resto }]) => ({
      id: Number(chave),
      ...(liga !== OUTROS && { externo: chave, liga }),
      ...resto,
      data: inicio === null ? null : paraHoraLocal(inicio),
    }))
  )
}

const CAMPOS = ['timeCasa', 'timeFora', 'inicio', 'semHora', 'situacao', 'fecha', 'resultadoManual']
const mesmoPlacar = (a, b) => a?.placarCasa === b?.placarCasa && a?.placarFora === b?.placarFora
const mesmoJogo = (a, b) => a && b && CAMPOS.every((c) => a[c] === b[c]) && mesmoPlacar(a.resultado, b.resultado)

// Só as ligas que mudaram, para não gravar à toa.
export function ligasAlteradas(antes, depois) {
  return [...new Set([...Object.keys(antes), ...Object.keys(depois)])].filter((liga) => {
    const [a, b] = [antes[liga] ?? {}, depois[liga] ?? {}]
    const chaves = Object.keys(b)
    return chaves.length !== Object.keys(a).length || chaves.some((c) => !mesmoJogo(a[c], b[c]))
  })
}

// Todos os palpites guardados: [{ liga, chave, uid }]. `meus` é a cópia particular de cada pessoa: { uid: { chave: placar } }.
// De um jogo que já saiu da lista não se sabe mais a liga; aí entram todas.
export function listarPalpites(meus, ligas, todasAsLigas) {
  return Object.entries(meus).flatMap(([uid, palpites]) =>
    Object.keys(palpites).flatMap((chave) => {
      const liga = Object.keys(ligas).find((l) => ligas[l][chave])
      return (liga ? [liga] : [...todasAsLigas, OUTROS]).map((l) => ({ liga: l, chave, uid }))
    })
  )
}

// Junta tudo o que veio do banco em { jogos, palpites, cores, ligas, marcados, quemPalpitou }.
export function montarDados({ bolao, ligas, participantes, marcas, meus, revelados, placares, uid, agora }) {
  const nomes = new Map(participantes.map((p) => [p.uid, p.nome]))
  const jogos = doBanco(ligas).map((j) => {
    const placar = placares[chaveDe(j)]
    return placar && !j.resultado ? { ...j, ...placar } : j
  })

  const quemPalpitou = {}
  for (const [pessoa, chaves] of Object.entries(marcas)) {
    if (nomes.has(pessoa)) for (const chave of chaves) (quemPalpitou[chave] ??= []).push(pessoa)
  }

  const palpites = jogos.flatMap((jogo) => {
    const chave = chaveDe(jogo)
    const revelado = palpiteFechado(jogo, agora) ? revelados[chave] : null
    const lista = revelado?.palpites ?? (meus[chave] ? [{ uid, ...meus[chave] }] : [])
    return lista
      .filter((p) => nomes.has(p.uid))
      .map((p) => ({
        id: `${chave} ${p.uid}`, uid: p.uid, participante: nomes.get(p.uid), jogoId: jogo.id,
        placarCasa: p.placarCasa, placarFora: p.placarFora,
      }))
  })

  return {
    jogos, palpites, quemPalpitou, cores: bolao.cores, ligas: bolao.ligas,
    marcados: jogos.filter((j) => quemPalpitou[chaveDe(j)]).map((j) => j.id),
  }
}

// linhas do formulário → { gravar: [{ liga, chave, placar | null }] } ou { erro }
export function prepararPalpites(linhas, jogos, agora) {
  const gravar = []
  for (const linha of linhas) {
    const jogo = jogos.find((j) => j.id === linha.jogoId)
    if (!jogo) return { erro: 'Uma das partidas não existe mais.' }
    const nome = `${jogo.timeCasa} × ${jogo.timeFora}`
    if (palpiteFechado(jogo, agora)) return { erro: `${nome} já começou e não aceita mais palpites.` }
    const vazios = [linha.placarCasa, linha.placarFora].filter((v) => String(v).trim() === '').length
    const placar = { placarCasa: gols(linha.placarCasa), placarFora: gols(linha.placarFora) }
    if (vazios < 2 && (placar.placarCasa === null || placar.placarFora === null)) {
      return { erro: `Confira ${nome}. Preencha os dois placares com números de 0 a 99.` }
    }
    gravar.push({ liga: ligaDe(jogo), chave: chaveDe(jogo), placar: vazios === 2 ? null : placar })
  }
  return { gravar }
}
