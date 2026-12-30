// Na sala aparece um jogo por vez. Aqui se decide em qual ela abre e para qual vai o botão "Próximo sem palpite".
import { dataValida } from './datas.js'
import { palpiteFechado } from './regras.js'
import { descreverJogo } from './situacao.js'

// O jogo rolando, depois o que falta palpitar, o próximo com data e, sem nada à frente, o último que passou.
export function jogoDeAbertura(jogos, faltam, agora) {
  const temData = (j) => dataValida(j.data)
  return (
    jogos.find((j) => !j.resultado && palpiteFechado(j, agora) && descreverJogo(j, agora) === 'Em jogo') ??
    jogos.find((j) => faltam.includes(j)) ??
    jogos.find((j) => temData(j) && !palpiteFechado(j, agora) && j.situacao !== 'adiado') ??
    jogos.findLast((j) => temData(j) && j.resultado) ??
    jogos.at(-1)
  )
}

// O próximo sem palpite depois do atual; no fim da fila, volta ao primeiro que ficou para trás.
export function proximoSemPalpite(jogos, faltam, atual) {
  const outros = jogos.filter((j) => j !== atual && faltam.includes(j))
  return outros.find((j) => jogos.indexOf(j) > jogos.indexOf(atual)) ?? outros[0] ?? faltam.find((j) => j !== atual)
}
