// Regras do bolão. Sem React aqui, para poder testar com `npm test`.
import { dataValida, jaComecou, ordenarPorData } from './datas.js'

// "Ana", " ana " e "ANA" são a mesma pessoa; "Atlético" e "Atletico", o mesmo time.
export const normalizar = (texto) =>
  texto.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

const limpar = (texto) => texto.trim().replace(/\s+/g, ' ')

export const gols = (valor) =>
  /^\d{1,2}$/.test(String(valor).trim()) ? Number(valor) : null

export const PADROES_CAMISA = ['lisa', 'listras', 'aros', 'diagonal']
const ehCor = (cor) => /^#[0-9a-f]{6}$/i.test(cor)
export const corValida = (c) =>
  ehCor(c?.base) && ehCor(c?.detalhe) && PADROES_CAMISA.includes(c?.padrao)

// Nunca repete um id já usado, mesmo com dois cadastros no mesmo milissegundo.
export const novoId = (itens) => Math.max(Date.now(), ...itens.map((i) => i.id + 1))

const ERRO_PLACAR = 'Preencha os dois placares com números de 0 a 99.'

const trocar = (lista, id, mudancas) =>
  lista.map((item) => (item.id === id ? { ...item, ...mudancas } : item))

// Cada operação devolve { dados } com o novo estado ou { erro } com a mensagem.

// `cores` guarda as camisas escolhidas para times fora da lista: [{ nome, base, detalhe, padrao }].
export function salvarJogo(dados, { id, timeCasa, timeFora, data, cores = [] }) {
  const jogo = {
    timeCasa: limpar(timeCasa),
    timeFora: limpar(timeFora),
    data: dataValida(data) ? data : null,
  }
  if (!jogo.timeCasa || !jogo.timeFora) return { erro: 'Preencha os dois times.' }
  if (normalizar(jogo.timeCasa) === normalizar(jogo.timeFora)) {
    return { erro: 'Os dois times precisam ser diferentes.' }
  }
  const novasCores = cores
    .filter(corValida)
    .map(({ nome, base, detalhe, padrao }) => [normalizar(nome), { base, detalhe, padrao }])
  return {
    dados: {
      ...dados,
      jogos: id
        ? trocar(dados.jogos, id, jogo)
        : [...dados.jogos, { id: novoId(dados.jogos), ...jogo }],
      cores: { ...dados.cores, ...Object.fromEntries(novasCores) },
    },
  }
}

export function removerJogo(dados, id) {
  return {
    dados: {
      ...dados,
      jogos: dados.jogos.filter((j) => j.id !== id),
      palpites: dados.palpites.filter((p) => p.jogoId !== id),
    },
  }
}

// Serve tanto para registrar quanto para corrigir um resultado.
export function salvarResultado(dados, { jogoId, placarCasa, placarFora }) {
  if (!dados.jogos.some((j) => j.id === jogoId)) return { erro: 'Esta partida não existe mais.' }
  const resultado = { placarCasa: gols(placarCasa), placarFora: gols(placarFora) }
  if (resultado.placarCasa === null || resultado.placarFora === null) return { erro: ERRO_PLACAR }
  return { dados: { ...dados, jogos: trocar(dados.jogos, jogoId, { resultado, resultadoManual: true }) } }
}

// Em jogo de liga, a próxima busca traz de volta o placar da fonte.
export function desfazerResultado(dados, jogoId) {
  const mudancas = { resultado: null, resultadoManual: false }
  return { dados: { ...dados, jogos: trocar(dados.jogos, jogoId, mudancas) } }
}

// Jogo de liga fecha quando começa. Jogo cadastrado à mão, só quando recebe o resultado.
export function palpiteFechado(jogo, agora = new Date()) {
  if (jogo.resultado) return true
  // No bolão online, quem define a hora é o que está gravado no servidor.
  if (jogo.fecha !== undefined) return jogo.fecha !== null && jogo.fecha <= agora.getTime()
  if (!jogo.liga || jogo.situacao === 'adiado') return false
  if (jogo.situacao) return true // em andamento, encerrado ou cancelado
  if (!jogo.semHora) return jaComecou(jogo, agora)
  // Sem horário confirmado, vale até o fim do dia marcado.
  return new Date(`${jogo.data.slice(0, 10)}T23:59`) < agora
}

export function acharPalpite(palpites, participante, jogoId) {
  const chave = normalizar(participante)
  return palpites.find((p) => p.jogoId === jogoId && normalizar(p.participante) === chave)
}

const vazio = ({ placarCasa, placarFora }) =>
  String(placarCasa).trim() === '' && String(placarFora).trim() === ''

// Salva vários palpites de uma vez: cria, atualiza ou, com os dois campos vazios, remove.
// Se um deles tiver erro, nada é salvo.
export function salvarPalpites(dados, linhas, agora = new Date()) {
  let palpites = dados.palpites
  let mexeu = false
  for (const linha of linhas) {
    const nome = limpar(linha.participante)
    if (!nome) return { erro: 'Escreva o nome do participante.' }
    const jogo = dados.jogos.find((j) => j.id === linha.jogoId)
    if (!jogo) return { erro: 'Uma das partidas não existe mais.' }
    if (jogo.resultado) return { erro: `${jogo.timeCasa} × ${jogo.timeFora} já tem resultado.` }
    if (palpiteFechado(jogo, agora)) {
      return { erro: `${jogo.timeCasa} × ${jogo.timeFora} já começou e não aceita mais palpites.` }
    }

    const atual = acharPalpite(palpites, nome, jogo.id)
    if (vazio(linha)) {
      if (atual) {
        palpites = palpites.filter((p) => p !== atual)
        mexeu = true
      }
      continue
    }
    const placar = { placarCasa: gols(linha.placarCasa), placarFora: gols(linha.placarFora) }
    if (placar.placarCasa === null || placar.placarFora === null) {
      return { erro: `Confira o palpite de ${nome} para ${jogo.timeCasa} × ${jogo.timeFora}. ${ERRO_PLACAR}` }
    }
    mexeu = true
    if (atual) {
      palpites = trocar(palpites, atual.id, placar)
    } else {
      const conhecido = palpites.find((p) => normalizar(p.participante) === normalizar(nome))
      palpites = [
        ...palpites,
        { id: novoId(palpites), participante: conhecido?.participante ?? nome, jogoId: jogo.id, ...placar },
      ]
    }
  }
  if (!mexeu) return { erro: 'Preencha pelo menos um placar.' }
  return { dados: { ...dados, palpites } }
}

// Quem já palpitou em algum jogo, em ordem alfabética.
export function listarParticipantes(palpites) {
  const nomes = new Map(palpites.map((p) => [normalizar(p.participante), p.participante]))
  return [...nomes.values()].sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

// 3 = placar exato, 1 = acertou vencedor ou empate, 0 = errou, null = sem resultado.
export function calcularPontos(jogo, palpite) {
  const r = jogo.resultado
  if (!r) return null
  if (palpite.placarCasa === r.placarCasa && palpite.placarFora === r.placarFora) return 3
  const saldoPalpite = Math.sign(palpite.placarCasa - palpite.placarFora)
  return saldoPalpite === Math.sign(r.placarCasa - r.placarFora) ? 1 : 0
}

// Desempate por placares exatos. Quem empata em tudo divide a mesma posição.
// `participantes` (opcional) inclui quem ainda não palpitou; no online cada um é identificado pelo uid.
export function montarRanking({ jogos, palpites, participantes = [] }) {
  const nova = (chave, participante) => ({ chave, participante, pontos: 0, palpites: 0, exatos: 0, forma: [] })
  const pessoas = new Map(participantes.map(({ uid, nome }) => [uid, nova(uid, nome)]))
  for (const jogo of ordenarPorData(jogos)) {
    for (const p of palpites.filter((p) => p.jogoId === jogo.id)) {
      const chave = p.uid ?? normalizar(p.participante)
      const pessoa = pessoas.get(chave) ?? nova(chave, p.participante)
      pessoa.palpites += 1
      const pontos = calcularPontos(jogo, p)
      if (pontos !== null) {
        pessoa.pontos += pontos
        pessoa.forma.push(pontos)
        if (pontos === 3) pessoa.exatos += 1
      }
      pessoas.set(chave, pessoa)
    }
  }
  const ordem = [...pessoas.values()].sort(
    (a, b) =>
      b.pontos - a.pontos || b.exatos - a.exatos ||
      a.participante.localeCompare(b.participante, 'pt-BR')
  )
  let posicao = 0
  return ordem.map((pessoa, i) => {
    const anterior = ordem[i - 1]
    if (anterior?.pontos !== pessoa.pontos || anterior.exatos !== pessoa.exatos) posicao = i + 1
    return { ...pessoa, posicao }
  })
}
