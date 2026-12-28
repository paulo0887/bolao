// Junta os jogos buscados na fonte com o que já está salvo. Nunca apaga um palpite.
import { novoId, normalizar, palpiteFechado } from './regras.js'
import { clubeConhecido } from './times.js'

const MESES_A_FRENTE = 2

const mesDe = (data) => `${data.getFullYear()}${String(data.getMonth() + 1).padStart(2, '0')}`

// `marcados` existe no bolão online: jogos com palpites que ainda estão escondidos.
const jogosComPalpite = (dados) => new Set([...dados.palpites.map((p) => p.jogoId), ...(dados.marcados ?? [])])

// Jogos de liga com palpites que ainda esperam o resultado.
export function esperandoResultado(dados) {
  const comPalpite = jogosComPalpite(dados)
  return dados.jogos.filter((j) => j.liga && !j.resultado && comPalpite.has(j.id))
}

// completo: este mês e os próximos de cada liga seguida. Senão, só os meses dos jogos em aberto.
export function montarPedidos(dados, completo, agora = new Date()) {
  const pedidos = new Map()
  const incluir = (liga, mes) => pedidos.set(`${liga} ${mes}`, { liga, mes })
  for (const jogo of esperandoResultado(dados)) {
    if (!completo && !palpiteFechado(jogo, agora)) continue
    // A fonte separa os meses pelo horário dos Estados Unidos, algumas horas atrás do nosso.
    const inicio = new Date(jogo.data)
    incluir(jogo.liga, mesDe(inicio))
    incluir(jogo.liga, mesDe(new Date(inicio.getTime() - 5 * 3600000)))
  }
  if (completo) {
    for (const liga of dados.ligas) {
      for (let i = 0; i <= MESES_A_FRENTE; i++) {
        incluir(liga, mesDe(new Date(agora.getFullYear(), agora.getMonth() + i, 1)))
      }
    }
  }
  return [...pedidos.values()]
}

// Tira jogos de liga que ninguém palpitou e que já fecharam ou são de ligas não seguidas.
function limpar(dados, agora) {
  const comPalpite = jogosComPalpite(dados)
  return dados.jogos.filter(
    (j) => !j.liga || comPalpite.has(j.id) || (dados.ligas.includes(j.liga) && !palpiteFechado(j, agora))
  )
}

export function definirLigas(dados, ligas, agora = new Date()) {
  const novos = { ...dados, ligas }
  return { dados: { ...novos, jogos: limpar(novos, agora) } }
}

function juntar(salvo, { externo, liga, timeCasa, timeFora, data, semHora, situacao, resultado }) {
  const jogo = { ...salvo, externo, liga, timeCasa, timeFora, data, semHora, situacao, fecha: undefined }
  // Um placar corrigido à mão vale mais que o da fonte, e placar nenhum não apaga o que já existe.
  if (!salvo.resultadoManual && resultado) jogo.resultado = resultado
  return jogo
}

// ligasCompletas: ligas em que a lista recebida é inteira; o que sumiu dela e não tem palpite sai.
export function juntarJogos(dados, recebidos, ligasCompletas, agora = new Date()) {
  const comPalpite = jogosComPalpite(dados)
  const porId = new Map(recebidos.map((j) => [j.externo, j]))
  const cores = { ...dados.cores }

  const jogos = dados.jogos
    .filter((j) => !j.liga || porId.has(j.externo) || comPalpite.has(j.id) || !ligasCompletas.has(j.liga))
    .map((j) => (j.liga && porId.has(j.externo) ? juntar(j, porId.get(j.externo)) : j))

  const salvos = new Set(jogos.map((j) => j.externo))
  let id = novoId(dados.jogos)
  for (const recebido of recebidos) {
    if (salvos.has(recebido.externo) || !dados.ligas.includes(recebido.liga)) continue
    if (palpiteFechado(recebido, agora)) continue
    jogos.push(juntar({ id: id++ }, recebido))
    for (const [i, nome] of [recebido.timeCasa, recebido.timeFora].entries()) {
      const { base, detalhe } = recebido.cores[i]
      const chave = normalizar(nome)
      if (base && !clubeConhecido(nome) && !Object.hasOwn(cores, chave)) {
        cores[chave] = { base, detalhe: detalhe ?? '#ffffff', padrao: 'lisa' }
      }
    }
  }
  const novos = { ...dados, jogos, cores }
  return { dados: { ...novos, jogos: limpar(novos, agora) } }
}
