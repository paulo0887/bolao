// Regras do bolão. Sem React aqui, para poder testar com `npm test`.
import { dataValida } from './datas.js'

// "Ana", " ana " e "ANA" são a mesma pessoa; "Atlético" e "Atletico", o mesmo time.
export const normalizar = (texto) =>
  texto.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const limpar = (texto) => texto.trim().replace(/\s+/g, ' ')

export const gols = (valor) =>
  /^\d{1,2}$/.test(String(valor).trim()) ? Number(valor) : null

// Nunca repete um id já usado, mesmo com dois cadastros no mesmo milissegundo.
const novoId = (itens) => Math.max(Date.now(), ...itens.map((i) => i.id + 1))

const ERRO_PLACAR = 'Preencha os dois placares com números de 0 a 99.'

// Cada operação devolve { dados } com o novo estado ou { erro } com a mensagem.
const trocar = (lista, id, mudancas) =>
  lista.map((item) => (item.id === id ? { ...item, ...mudancas } : item))

export function salvarJogo(dados, { id, timeCasa, timeFora, data }) {
  const times = {
    timeCasa: limpar(timeCasa),
    timeFora: limpar(timeFora),
    data: dataValida(data) ? data : null,
  }
  if (!times.timeCasa || !times.timeFora) return { erro: 'Preencha os dois times.' }
  if (normalizar(times.timeCasa) === normalizar(times.timeFora)) {
    return { erro: 'Os dois times precisam ser diferentes.' }
  }
  const jogos = id
    ? trocar(dados.jogos, id, times)
    : [...dados.jogos, { id: novoId(dados.jogos), ...times }]
  return { dados: { ...dados, jogos } }
}

export function removerJogo(dados, id) {
  return {
    dados: {
      jogos: dados.jogos.filter((j) => j.id !== id),
      palpites: dados.palpites.filter((p) => p.jogoId !== id),
    },
  }
}

// Serve tanto para registrar quanto para corrigir um resultado.
export function salvarResultado(dados, { jogoId, placarCasa, placarFora }) {
  if (!dados.jogos.some((j) => j.id === jogoId)) return { erro: 'Escolha uma partida.' }
  const resultado = { placarCasa: gols(placarCasa), placarFora: gols(placarFora) }
  if (resultado.placarCasa === null || resultado.placarFora === null) return { erro: ERRO_PLACAR }
  return { dados: { ...dados, jogos: trocar(dados.jogos, jogoId, { resultado }) } }
}

export function desfazerResultado(dados, jogoId) {
  return { dados: { ...dados, jogos: trocar(dados.jogos, jogoId, { resultado: null }) } }
}

export function adicionarPalpite(dados, { participante, jogoId, placarCasa, placarFora }) {
  const nome = limpar(participante)
  if (!nome) return { erro: 'Escreva o nome do participante.' }
  const jogo = dados.jogos.find((j) => j.id === jogoId)
  if (!jogo) return { erro: 'Escolha uma partida.' }
  if (jogo.resultado) return { erro: 'Esta partida já tem resultado.' }
  const casa = gols(placarCasa)
  const fora = gols(placarFora)
  if (casa === null || fora === null) return { erro: ERRO_PLACAR }

  const daPessoa = dados.palpites.filter(
    (p) => normalizar(p.participante) === normalizar(nome)
  )
  if (daPessoa.some((p) => p.jogoId === jogoId)) {
    return { erro: `${daPessoa[0].participante} já tem palpite nesta partida. Use "Editar" na lista.` }
  }
  const palpite = {
    id: novoId(dados.palpites),
    participante: daPessoa[0]?.participante ?? nome,
    jogoId,
    placarCasa: casa,
    placarFora: fora,
  }
  return { dados: { ...dados, palpites: [...dados.palpites, palpite] } }
}

export function editarPalpite(dados, { id, placarCasa, placarFora }) {
  const palpite = dados.palpites.find((p) => p.id === id)
  if (!palpite) return { erro: 'Este palpite não existe mais.' }
  if (dados.jogos.find((j) => j.id === palpite.jogoId)?.resultado) {
    return { erro: 'Esta partida já tem resultado.' }
  }
  const casa = gols(placarCasa)
  const fora = gols(placarFora)
  if (casa === null || fora === null) return { erro: ERRO_PLACAR }
  return {
    dados: {
      ...dados,
      palpites: trocar(dados.palpites, id, { placarCasa: casa, placarFora: fora }),
    },
  }
}

export function removerPalpite(dados, id) {
  return { dados: { ...dados, palpites: dados.palpites.filter((p) => p.id !== id) } }
}

// 3 = placar exato, 1 = acertou vencedor ou empate, 0 = errou, null = sem resultado.
export function calcularPontos(jogos, palpite) {
  const r = jogos.find((j) => j.id === palpite.jogoId)?.resultado
  if (!r) return null
  if (palpite.placarCasa === r.placarCasa && palpite.placarFora === r.placarFora) return 3
  const saldoPalpite = Math.sign(palpite.placarCasa - palpite.placarFora)
  return saldoPalpite === Math.sign(r.placarCasa - r.placarFora) ? 1 : 0
}

export function montarRanking({ jogos, palpites }) {
  const pessoas = new Map()
  for (const p of palpites) {
    const chave = normalizar(p.participante)
    const pessoa = pessoas.get(chave) ?? {
      chave, participante: p.participante, pontos: 0, palpites: 0, exatos: 0,
    }
    const pontos = calcularPontos(jogos, p) ?? 0
    pessoa.pontos += pontos
    pessoa.palpites += 1
    if (pontos === 3) pessoa.exatos += 1
    pessoas.set(chave, pessoa)
  }
  return [...pessoas.values()].sort((a, b) => b.pontos - a.pontos || b.exatos - a.exatos)
}
