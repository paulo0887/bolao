import test from 'node:test'
import assert from 'node:assert/strict'
import * as r from '../src/regras.js'
import { formatarData, ordenarPorData } from '../src/datas.js'
import { interpretar } from '../src/armazenamento.js'

const base = () => {
  let d = { jogos: [], palpites: [] }
  d = r.salvarJogo(d, { timeCasa: 'Flamengo', timeFora: 'Corinthians' }).dados
  return r.salvarJogo(d, { timeCasa: 'Santos', timeFora: 'Bahia' }).dados
}
const palpitar = (d, participante, jogo, placarCasa, placarFora) =>
  r.adicionarPalpite(d, { participante, jogoId: d.jogos[jogo].id, placarCasa, placarFora })

test('ids não se repetem', () => {
  const [a, b] = base().jogos
  assert.notEqual(a.id, b.id)
})

test('recusa time contra ele mesmo e time vazio', () => {
  assert.ok(r.salvarJogo(base(), { timeCasa: 'Santos', timeFora: ' santos ' }).erro)
  assert.ok(r.salvarJogo(base(), { timeCasa: 'Santos', timeFora: ' ' }).erro)
})

test('recusa placar vazio, negativo, quebrado ou enorme', () => {
  for (const v of ['', '-1', '1.5', '1e1', '100']) assert.ok(palpitar(base(), 'Ana', 0, v, '0').erro, v)
  const d = palpitar(base(), 'Ana', 0, '1', '0').dados
  for (const v of ['', '-5']) {
    assert.ok(r.editarPalpite(d, { id: d.palpites[0].id, placarCasa: v, placarFora: '0' }).erro)
  }
})

test('um palpite por pessoa em cada partida, sem ligar para maiúsculas', () => {
  const d = palpitar(base(), 'Ana', 0, '1', '0').dados
  assert.ok(palpitar(d, ' ANA ', 0, '2', '0').erro)
  const d2 = palpitar(d, 'ana', 1, '2', '0').dados
  const ranking = r.montarRanking(d2)
  assert.equal(ranking.length, 1)
  assert.equal(ranking[0].participante, 'Ana')
  assert.equal(ranking[0].palpites, 2)
})

test('pontos: exato 3, vencedor ou empate 1, erro 0; corrigir e desfazer recalculam', () => {
  let d = base()
  d = palpitar(d, 'Ana', 0, '2', '1').dados
  d = palpitar(d, 'Bruno', 0, '1', '0').dados
  d = palpitar(d, 'Carla', 0, '0', '0').dados
  const jogoId = d.jogos[0].id
  const pontos = (x) => x.palpites.map((p) => r.calcularPontos(x.jogos, p))
  assert.deepEqual(pontos(d), [null, null, null])
  d = r.salvarResultado(d, { jogoId, placarCasa: '2', placarFora: '1' }).dados
  assert.deepEqual(pontos(d), [3, 1, 0])
  assert.ok(palpitar(d, 'Davi', 0, '1', '1').erro)
  d = r.salvarResultado(d, { jogoId, placarCasa: '1', placarFora: '1' }).dados
  assert.deepEqual(pontos(d), [0, 0, 1])
  assert.equal(r.montarRanking(d)[0].participante, 'Carla')
  assert.deepEqual(pontos(r.desfazerResultado(d, jogoId).dados), [null, null, null])
})

test('excluir partida leva só os palpites dela', () => {
  let d = palpitar(base(), 'Ana', 0, '1', '0').dados
  d = palpitar(d, 'Ana', 1, '1', '0').dados
  const depois = r.removerJogo(d, d.jogos[0].id).dados
  assert.equal(depois.jogos.length, 1)
  assert.equal(depois.palpites.length, 1)
  assert.equal(depois.palpites[0].jogoId, depois.jogos[0].id)
})

test('dados salvos voltam iguais e dados estragados não derrubam o site', () => {
  const d = palpitar(base(), 'Ana', 0, '1', '0').dados
  assert.deepEqual(interpretar(JSON.stringify(d)), { dados: d, ok: true })
  for (const ruim of ['{', 'null', '{}', '{"jogos":[null],"palpites":[]}']) {
    assert.deepEqual(interpretar(ruim), { dados: { jogos: [], palpites: [] }, ok: false })
  }
})

test('datas: formato, ordem e jogos antigos sem data', () => {
  const agora = new Date('2026-12-22T10:00')
  assert.equal(formatarData('2026-12-22T16:00', agora), 'Hoje, 16:00')
  assert.equal(formatarData('2026-12-23T00:30', agora), 'Amanhã, 00:30')
  assert.equal(formatarData('2026-12-27T16:00', agora), 'dom, 27/12, 16:00')
  assert.equal(formatarData('2027-01-02T16:00', agora), 'sáb, 02/01/2027, 16:00')
  for (const v of [undefined, null, '', 'xx']) assert.equal(formatarData(v, agora), 'Sem data')
  const ordem = ordenarPorData([{ id: 1 }, { id: 2, data: '2026-12-30T10:00' }, { id: 3, data: '2026-12-25T10:00' }])
  assert.deepEqual(ordem.map((j) => j.id), [3, 2, 1])
  const antigo = { jogos: [{ id: 1, timeCasa: 'A', timeFora: 'B' }], palpites: [] }
  assert.equal(interpretar(JSON.stringify(antigo)).ok, true)
  assert.equal(r.salvarJogo(antigo, { timeCasa: 'C', timeFora: 'D', data: 'xx' }).dados.jogos[1].data, null)
})
