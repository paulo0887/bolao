// Data e hora ficam salvas como o campo do navegador entrega: "2026-12-27T16:00", hora local.
const FORMATO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

export const dataValida = (texto) =>
  FORMATO.test(texto ?? '') && !Number.isNaN(new Date(texto).getTime())

const inicioDoDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function formatarData(texto, agora = new Date()) {
  if (!dataValida(texto)) return 'Sem data'
  const data = new Date(texto)
  const dias = Math.round((inicioDoDia(data) - inicioDoDia(agora)) / 86400000)
  const hora = texto.slice(11)
  if (dias === 0) return `Hoje, ${hora}`
  if (dias === 1) return `Amanhã, ${hora}`
  if (dias === -1) return `Ontem, ${hora}`
  const semana = data.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
  const ano = data.getFullYear() === agora.getFullYear() ? '' : `/${texto.slice(0, 4)}`
  return `${semana}, ${texto.slice(8, 10)}/${texto.slice(5, 7)}${ano}, ${hora}`
}

// Do jogo mais cedo para o mais tarde; sem data vai para o fim, na ordem do cadastro.
export const ordenarPorData = (jogos) =>
  [...jogos].sort((a, b) => {
    const [x, y] = [a, b].map((j) => (dataValida(j.data) ? j.data : '~'))
    return x < y ? -1 : x > y ? 1 : a.id - b.id
  })
