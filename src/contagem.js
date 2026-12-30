import { dataValida } from './datas.js'

const DIA = 86400000

// "Faltam 2 h 05 min" nas últimas 24 horas; nos 10 minutos finais mostra também os segundos.
export function contarTempo(jogo, agora) {
  if (!dataValida(jogo.data) || jogo.semHora || ['adiado', 'cancelado'].includes(jogo.situacao)) return null
  const falta = new Date(jogo.data) - agora
  if (falta > DIA) return null
  if (falta <= 0) return { texto: 'Começando', perto: true }

  const total = Math.ceil(falta / 1000)
  const [h, min, s] = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
  const dois = (n) => String(n).padStart(2, '0')
  let tempo
  if (h > 0) tempo = `${h} h${min ? ` ${dois(min)} min` : ''}`
  else if (min >= 10) tempo = `${min} min`
  else if (min > 0) tempo = `${min} min ${dois(s)} s`
  else tempo = `${s} s`
  return { texto: `${(h || min || s) === 1 ? 'Falta' : 'Faltam'} ${tempo}`, perto: h === 0 }
}
