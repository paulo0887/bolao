import test from 'node:test'
import assert from 'node:assert/strict'
import * as r from '../src/regras.js'
import { buscarJogos, lerEvento, lerNoventaMinutos } from '../src/fonte.js'
import { definirLigas, esperandoResultado, juntarJogos, montarPedidos } from '../src/sincronizar.js'
import { interpretar } from '../src/armazenamento.js'

const AGORA = new Date(2027, 0, 27, 12, 0)
const VAZIO = { jogos: [], palpites: [], cores: {}, ligas: ['bra.1'] }
const TODAS = new Set(['bra.1'])

const recebido = (externo, mudancas = {}) => ({
  externo, liga: 'bra.1', timeCasa: 'Flamengo', timeFora: `Time ${externo}`, data: '2027-01-27T20:00',
  semHora: false, situacao: null, resultado: null, cores: [{}, { base: '#112233', detalhe: null }], ...mudancas,
})
const palpitar = (d, externo, nome = 'Ana', agora = AGORA) => r.salvarPalpites(d, [{
  participante: nome, jogoId: d.jogos.find((j) => j.externo === externo).id, placarCasa: '2', placarFora: '1',
}], agora)
const final = (casa, fora) => ({ situacao: 'encerrado', resultado: { placarCasa: casa, placarFora: fora } })

const evento = (tipo, mudancas = {}) => ({
  id: '9', date: '2027-01-27T23:00Z', status: { type: tipo },
  competitions: [{
    timeValid: true,
    competitors: [
      { homeAway: 'away', score: '1', team: { displayName: 'Santos', color: '000000' } },
      { homeAway: 'home', score: '3', team: { displayName: 'Villareal' } },
    ],
    ...mudancas,
  }],
})
const FIM = { name: 'STATUS_FULL_TIME', state: 'post', completed: true }
const AET = { name: 'STATUS_FINAL_AET', state: 'post', completed: true }
const detalhe = (casa, fora) => ({ header: { competitions: [{ competitors: [
  { homeAway: 'away', linescores: fora.map((n) => ({ displayValue: `${n}` })) },
  { homeAway: 'home', linescores: casa.map((n) => ({ displayValue: `${n}` })) },
] }] } })

test('lê o evento da fonte: mando, placar, situação e times indefinidos', () => {
  const j = lerEvento(evento(FIM), 'esp.1')
  assert.deepEqual([j.timeCasa, j.timeFora, j.resultado], ['Villarreal', 'Santos', { placarCasa: 3, placarFora: 1 }])
  assert.equal(new Date(j.data).getTime(), Date.parse('2027-01-27T23:00Z'))
  const situacao = (name, state, completed = false) => lerEvento(evento({ name, state, completed }), 'x')
  assert.equal(situacao('STATUS_SCHEDULED', 'pre').situacao, null)
  assert.equal(situacao('STATUS_SCHEDULED', 'pre').resultado, null)
  assert.equal(situacao('STATUS_SECOND_HALF', 'in').situacao, 'andamento')
  assert.equal(situacao('STATUS_POSTPONED', 'post').situacao, 'adiado')
  assert.equal(situacao('STATUS_ABANDONED', 'post').situacao, 'cancelado')
  const semTime = [{ homeAway: 'home', team: { displayName: 'TBD' } }, { homeAway: 'away', team: { displayName: 'Santos' } }]
  assert.equal(lerEvento(evento(FIM, { competitors: semTime }), 'x'), null)
})

test('ao vivo: placar e tempo do momento, sem virar resultado', () => {
  const vivo = (name, displayClock, state = 'in') => {
    const e = evento({ name, state, completed: false })
    e.status.displayClock = displayClock
    return lerEvento(e, 'x')
  }
  const j = vivo('STATUS_FIRST_HALF', "20'")
  assert.deepEqual([j.resultado, j.aoVivo], [null, { placarCasa: 3, placarFora: 1, tempo: 'Ao vivo, 20 min' }])
  assert.equal(vivo('STATUS_FIRST_HALF', "45'+2'").aoVivo.tempo, 'Ao vivo, 45+2 min')
  assert.equal(vivo('STATUS_HALFTIME', "45'").aoVivo.tempo, 'Intervalo')
  assert.equal(vivo('STATUS_SECOND_HALF', undefined).aoVivo.tempo, 'Ao vivo')
  assert.match(vivo('STATUS_FIRST_HALF_EXTRA_TIME', "95'").aoVivo.tempo, /Prorrogação/)
  assert.equal(vivo('STATUS_SCHEDULED', "0'", 'pre').aoVivo, null)
  assert.equal(lerEvento(evento(FIM), 'x').aoVivo, null)
})

test('jogo começado: pede o dia, que vale mais que a lista atrasada do mês', async (t) => {
  const d = palpitar(juntarJogos(VAZIO, [recebido('9', { data: '2027-01-27T22:00' })], TODAS, AGORA).dados, '9').dados
  assert.deepEqual(montarPedidos(d, false, AGORA), [])
  const depois = new Date(2027, 0, 27, 22, 30)
  assert.deepEqual(montarPedidos(d, false, depois).map((p) => p.datas), ['20270127'])
  const pedidos = montarPedidos(d, true, depois)
  assert.equal(pedidos.at(-1).datas, '20270127')

  t.mock.method(globalThis, 'fetch', async (url) => {
    const doDia = url.includes('dates=20270127&')
    if (doDia) return { ok: true, json: async () => ({ events: [evento(FIM)] }) }
    await new Promise((r) => setTimeout(r, 5)) // o mês responde por último e atrasado
    return { ok: true, json: async () => ({ events: [evento({ name: 'STATUS_SECOND_HALF', state: 'in', completed: false })] }) }
  })
  const { jogos } = await buscarJogos(pedidos, new Set())
  assert.equal(jogos[0].situacao, 'encerrado')
})

test('prorrogação e pênaltis: só valem os 90 minutos', () => {
  assert.equal(lerEvento(evento(AET), 'x').resultado, null)
  assert.deepEqual(lerNoventaMinutos(detalhe([1, 1, 1, 0], [0, 2, 0, 0, 5])), { placarCasa: 2, placarFora: 2 })
  assert.equal(lerNoventaMinutos(detalhe([], [])), null)
})

test('busca: uma liga com erro não atrapalha as outras', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.includes('ger.1')) return { ok: false, status: 500 }
    return { ok: true, json: async () => (url.includes('summary') ? detalhe([1, 1, 1], [1, 0, 0]) : { events: [evento(AET)] }) }
  })
  const pedidos = [{ liga: 'bra.1', datas: '202701' }, { liga: 'ger.1', datas: '202701' }]
  const { jogos, falhas } = await buscarJogos(pedidos, new Set(['9']))
  assert.deepEqual(jogos[0].resultado, { placarCasa: 2, placarFora: 1 })
  assert.deepEqual([...falhas], ['ger.1'])
})

test('jogos entram uma vez só, com ids próprios, e só das ligas seguidas', () => {
  const lista = [recebido('1'), recebido('2'), recebido('3', { liga: 'ger.1' }), recebido('4', final(1, 0))]
  let d = juntarJogos(VAZIO, lista, TODAS, AGORA).dados
  d = juntarJogos(d, lista, TODAS, AGORA).dados
  assert.deepEqual(d.jogos.map((j) => j.externo), ['1', '2'])
  assert.notEqual(d.jogos[0].id, d.jogos[1].id)
  assert.equal(d.cores['time 1'].base, '#112233')
  assert.equal(d.cores.flamengo, undefined)
})

test('resultado chega sozinho, mantém o palpite e conta os pontos', () => {
  let d = juntarJogos(VAZIO, [recebido('1'), recebido('2')], TODAS, AGORA).dados
  d = palpitar(d, '1').dados
  d = juntarJogos(d, [recebido('1', final(2, 1)), recebido('2', final(0, 0))], TODAS, AGORA).dados
  assert.deepEqual(d.jogos.map((j) => j.externo), ['1']) // o 2 fechou sem palpites
  assert.equal(r.montarRanking(d)[0].pontos, 3)
  d = juntarJogos(d, [], TODAS, AGORA).dados // sumiu da fonte
  assert.equal(d.jogos[0].resultado.placarCasa, 2)
  assert.equal(d.palpites.length, 1)
})

test('placar corrigido à mão não é trocado pela fonte até ser desfeito', () => {
  let d = palpitar(juntarJogos(VAZIO, [recebido('1')], TODAS, AGORA).dados, '1').dados
  const jogoId = d.jogos[0].id
  d = r.salvarResultado(d, { jogoId, placarCasa: '1', placarFora: '1' }).dados
  d = juntarJogos(d, [recebido('1', final(2, 1))], TODAS, AGORA).dados
  assert.equal(d.jogos[0].resultado.placarCasa, 1)
  d = juntarJogos(r.desfazerResultado(d, jogoId).dados, [recebido('1', final(2, 1))], TODAS, AGORA).dados
  assert.equal(d.jogos[0].resultado.placarCasa, 2)
})

test('palpite de liga fecha no começo do jogo; adiado reabre; à mão não fecha', () => {
  const d = juntarJogos(VAZIO, [recebido('1')], TODAS, AGORA).dados
  assert.ok(palpitar(d, '1', 'Ana', new Date(2027, 0, 27, 19, 59)).dados)
  assert.match(palpitar(d, '1', 'Ana', new Date(2027, 0, 27, 20, 0)).erro, /já começou/)
  const fechado = (m, agora) => r.palpiteFechado(recebido('1', m), agora)
  assert.equal(fechado({ situacao: 'andamento' }, AGORA), true)
  assert.equal(fechado({ situacao: 'adiado' }, new Date(2027, 1, 1)), false)
  assert.equal(fechado({ semHora: true }, new Date(2027, 0, 27, 22)), false)
  assert.equal(fechado({ semHora: true }, new Date(2027, 0, 28, 0, 1)), true)
  assert.equal(r.palpiteFechado({ data: '2020-01-01T10:00' }, AGORA), false)
})

test('deixar uma liga tira só os jogos sem palpites; jogos à mão ficam', () => {
  let d = r.salvarJogo(VAZIO, { timeCasa: 'Santos', timeFora: 'Bahia' }).dados
  d = palpitar(juntarJogos(d, [recebido('1'), recebido('2')], TODAS, AGORA).dados, '1').dados
  d = definirLigas(d, [], AGORA).dados
  assert.deepEqual(d.jogos.map((j) => j.externo), [undefined, '1'])
  assert.equal(esperandoResultado(d).length, 1)
  assert.deepEqual(montarPedidos(d, true, AGORA), [{ liga: 'bra.1', datas: '202701' }])
})

test('jogo sem palpites que sai da lista só some se a liga veio inteira', () => {
  const d = juntarJogos(VAZIO, [recebido('1')], TODAS, AGORA).dados
  assert.equal(juntarJogos(d, [], new Set(), AGORA).dados.jogos.length, 1)
  assert.equal(juntarJogos(d, [], TODAS, AGORA).dados.jogos.length, 0)
})

test('pede três meses por liga, virando o ano', () => {
  const pedidos = montarPedidos(VAZIO, true, new Date(2026, 11, 31))
  assert.deepEqual(pedidos.map((p) => p.datas), ['202612', '202701', '202702'])
})

test('dados salvos: antigos abrem sem ligas, novos voltam iguais', () => {
  const antigo = interpretar('{"jogos":[{"id":1,"timeCasa":"A","timeFora":"B"}],"palpites":[]}')
  assert.deepEqual([antigo.ok, antigo.dados.ligas], [true, []])
  const d = palpitar(juntarJogos(VAZIO, [recebido('1')], TODAS, AGORA).dados, '1').dados
  const { dados, ok } = interpretar(JSON.stringify(d))
  assert.equal(ok, true)
  assert.deepEqual(dados, JSON.parse(JSON.stringify(d)))
})
