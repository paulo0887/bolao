// Busca os jogos reais na ESPN. É uma fonte aberta, mas não oficial: pode mudar sem aviso.
// Só este arquivo conhece o formato dela; para trocar de fonte, basta trocar aqui.
import { gols } from './regras.js'

const ENDERECO = 'https://site.api.espn.com/apis/site/v2/sports/soccer'
const NOMES = { Villareal: 'Villarreal', 'Conventry City': 'Coventry City' } // erros da fonte
const INDEFINIDO = /^(tbd|a definir)\b|\b(winner|loser|vencedor|perdedor)\b/i

const doisDigitos = (n) => String(n).padStart(2, '0')

// "2027-01-28T00:30Z" vira a data e a hora do relógio de quem está usando.
export function paraHoraLocal(iso) {
  const d = new Date(iso)
  return (
    `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}` +
    `T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`
  )
}

function lerSituacao({ name, state, completed }) {
  if (name.includes('POSTPONED')) return 'adiado'
  if (completed) return 'encerrado'
  if (state === 'in' || name.includes('SUSPENDED')) return 'andamento'
  return state === 'post' ? 'cancelado' : null
}

// "20'" vira "Ao vivo, 20 min"; "45'+2'" vira "Ao vivo, 45+2 min".
function lerTempo({ displayClock, type }) {
  if (/HALFTIME/.test(type.name)) return 'Intervalo'
  if (/EXTRA|OVERTIME|PEN|SHOOTOUT/.test(type.name)) return 'Prorrogação. Valem os 90 min'
  const minuto = /^\d+'?(\+\d+'?)?$/.test(displayClock) ? displayClock.replaceAll("'", '') : null
  return minuto ? `Ao vivo, ${minuto} min` : 'Ao vivo'
}

const cor = (hex) => (/^[0-9a-f]{6}$/i.test(hex) ? `#${hex}` : null)

// Transforma um evento da fonte em jogo, ou devolve null se ainda não há dois times definidos.
export function lerEvento(evento, liga) {
  const competicao = evento.competitions[0]
  const lado = (qual) => competicao.competitors.find((c) => c.homeAway === qual)
  const [casa, fora] = [lado('home'), lado('away')]
  const nomes = [casa, fora].map((c) => c?.team?.displayName)
  if (nomes.some((nome) => !nome || INDEFINIDO.test(nome))) return null

  const tipo = evento.status.type
  const situacao = lerSituacao(tipo)
  // O placar da fonte inclui a prorrogação; nesses jogos os 90 minutos vêm do detalhe.
  const passouDos90 = /AET|PEN|EXTRA/.test(tipo.name)
  const placar = { placarCasa: gols(casa.score), placarFora: gols(fora.score) }
  const placarCompleto = placar.placarCasa !== null && placar.placarFora !== null
  const temPlacar = situacao === 'encerrado' && placarCompleto

  return {
    externo: String(evento.id),
    liga,
    timeCasa: NOMES[nomes[0]] ?? nomes[0],
    timeFora: NOMES[nomes[1]] ?? nomes[1],
    data: paraHoraLocal(evento.date),
    semHora: competicao.timeValid === false,
    situacao,
    resultado: temPlacar && !passouDos90 ? placar : null,
    faltam90: temPlacar && passouDos90,
    // Só para mostrar: não vale ponto e não é gravado.
    aoVivo: situacao === 'andamento' && placarCompleto ? { ...placar, tempo: lerTempo(evento.status) } : null,
    cores: [casa, fora].map((c) => ({ base: cor(c.team.color), detalhe: cor(c.team.alternateColor) })),
  }
}

// Soma só o primeiro e o segundo tempo.
export function lerNoventaMinutos(detalhe) {
  const times = detalhe.header.competitions[0].competitors
  const somar = (qual) => {
    const tempos = times.find((t) => t.homeAway === qual)?.linescores?.slice(0, 2).map((t) => gols(t.displayValue))
    return tempos?.length === 2 && !tempos.includes(null) ? tempos[0] + tempos[1] : null
  }
  const placar = { placarCasa: somar('home'), placarFora: somar('away') }
  return placar.placarCasa === null || placar.placarFora === null ? null : placar
}

async function pedir(caminho) {
  const resposta = await fetch(`${ENDERECO}/${caminho}`, { signal: AbortSignal.timeout(15000) })
  if (!resposta.ok) throw new Error(`A fonte respondeu ${resposta.status}`)
  return resposta.json()
}

// pedidos: [{ liga, datas: '202701' ou '20270128' }]; o que vem depois na lista vale mais. precisam90: ids de jogos com palpites e sem resultado.
// Se um pedido falhar, os outros continuam valendo e a liga aparece em `falhas`.
export async function buscarJogos(pedidos, precisam90) {
  const falhas = new Set()
  const jogos = new Map()
  const listas = await Promise.all(
    pedidos.map(async ({ liga, datas }) => {
      try {
        const { events } = await pedir(`${liga}/scoreboard?dates=${datas}&limit=300&lang=pt&region=br`)
        return events.map((e) => lerEvento(e, liga))
      } catch {
        falhas.add(liga)
        return []
      }
    })
  )
  for (const jogo of listas.flat()) if (jogo) jogos.set(jogo.externo, jogo)
  await Promise.all(
    [...jogos.values()]
      .filter((j) => j.faltam90 && precisam90.has(j.externo))
      .map(async (jogo) => {
        try {
          jogo.resultado = lerNoventaMinutos(await pedir(`${jogo.liga}/summary?event=${jogo.externo}`))
        } catch {
          falhas.add(jogo.liga)
        }
      })
  )
  return { jogos: [...jogos.values()], falhas }
}
