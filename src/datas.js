// Data e hora ficam salvas como o campo do navegador entrega: "2026-12-27T16:00", hora local.
const FORMATO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

export const dataValida = (texto) =>
  FORMATO.test(texto ?? '') && !Number.isNaN(new Date(texto).getTime())

export const horaDe = ({ data, semHora }) => (dataValida(data) && !semHora ? data.slice(11) : null)

export const jaComecou = (jogo, agora = new Date()) =>
  dataValida(jogo.data) && new Date(jogo.data) <= agora

// Do jogo mais cedo para o mais tarde; sem data vai para o fim, na ordem do cadastro.
export const ordenarPorData = (jogos) =>
  [...jogos].sort((a, b) => {
    const [x, y] = [a, b].map((j) => (dataValida(j.data) ? j.data : '~'))
    return x < y ? -1 : x > y ? 1 : a.id - b.id
  })

const RELATIVOS = { '-1': 'Ontem', 0: 'Hoje', 1: 'Amanhã' }

// curto: para o seletor de dias; titulo e detalhe: para o cabeçalho do grupo.
export function nomearDia(dia, agora = new Date()) {
  if (!dia) return { curto: 'Sem data', titulo: 'Sem data', detalhe: '', distancia: null }
  const data = new Date(`${dia}T00:00`)
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate())
  const distancia = Math.round((data - hoje) / 86400000)
  const semana = data.toLocaleDateString('pt-BR', { weekday: 'long' })
  const outroAno = data.getFullYear() !== agora.getFullYear()
  const porExtenso = data.toLocaleDateString('pt-BR', {
    day: 'numeric', month: 'long', ...(outroAno && { year: 'numeric' }),
  })
  const relativo = RELATIVOS[distancia]
  return relativo
    ? { curto: relativo, titulo: relativo, detalhe: `${semana}, ${porExtenso}`, distancia }
    : { curto: `${dia.slice(8)}/${dia.slice(5, 7)}`, titulo: porExtenso, detalhe: semana, distancia }
}

// Hoje e os próximos dias primeiro, depois os jogos sem data e, por fim, os dias que já passaram.
export function agruparPorDia(jogos, agora = new Date()) {
  const grupos = new Map()
  for (const jogo of ordenarPorData(jogos)) {
    const dia = dataValida(jogo.data) ? jogo.data.slice(0, 10) : ''
    if (!grupos.has(dia)) grupos.set(dia, { dia, ...nomearDia(dia, agora), jogos: [] })
    grupos.get(dia).jogos.push(jogo)
  }
  const todos = [...grupos.values()]
  return [
    ...todos.filter((g) => g.distancia !== null && g.distancia >= 0),
    ...todos.filter((g) => g.distancia === null),
    ...todos.filter((g) => g.distancia !== null && g.distancia < 0).reverse(),
  ]
}
