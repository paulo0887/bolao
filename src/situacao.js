import { palpiteFechado } from './regras.js'

const DEMORA = 5 * 3600000 // tempo de sobra para a fonte trazer o placar

// Jogo de liga que já devia ter resultado: a fonte demorou e alguém pode lançar à mão.
// Jogo cadastrado à mão sempre espera por alguém, assim que começa.
export function faltaPlacar(jogo, agora) {
  if (jogo.resultado || jogo.situacao === 'cancelado') return false
  if (!jogo.liga) return !jogo.data || new Date(jogo.data) <= agora
  return palpiteFechado(jogo, agora) && new Date(jogo.data).getTime() + DEMORA < agora.getTime()
}

export function descreverJogo(jogo, agora) {
  if (jogo.situacao === 'adiado') return 'Adiado'
  if (jogo.situacao === 'cancelado') return 'Cancelado'
  if (jogo.liga && faltaPlacar(jogo, agora)) return 'Sem placar'
  if (jogo.liga && palpiteFechado(jogo, agora)) return 'Em jogo'
  return jogo.semHora ? 'Hora a definir' : null
}
