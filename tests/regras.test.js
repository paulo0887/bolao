import test from 'node:test'
import assert from 'node:assert/strict'
import * as r from '../src/regras.js'
import { agruparPorDia, jaComecou, nomearDia } from '../src/datas.js'
import { interpretar } from '../src/armazenamento.js'
import { camisaDoTime, clubeConhecido } from '../src/times.js'

const VAZIO = { jogos: [], palpites: [], cores: {}, ligas: [] }
const base = () => {
  const d = r.salvarJogo(VAZIO, { timeCasa: 'Flamengo', timeFora: 'Corinthians' }).dados
  return r.salvarJogo(d, { timeCasa: 'Santos', timeFora: 'Bahia' }).dados
}
const linha = (d, participante, jogo, placarCasa, placarFora) => ({
  participante, jogoId: d.jogos[jogo].id, placarCasa, placarFora,
})
const palpitar = (d, ...args) => r.salvarPalpites(d, [linha(d, ...args)])

test('ids não se repetem', () => {
  const [a, b] = base().jogos
  assert.notEqual(a.id, b.id)
})

test('recusa time contra ele mesmo e time vazio', () => {
  assert.ok(r.salvarJogo(base(), { timeCasa: 'Santos', timeFora: ' santos ' }).erro)
  assert.ok(r.salvarJogo(base(), { timeCasa: 'Santos', timeFora: ' ' }).erro)
})

test('recusa placar incompleto, negativo, quebrado ou enorme, sem salvar nada', () => {
  const d = base()
  for (const v of ['', '-1', '1.5', '1e1', '100']) assert.ok(palpitar(d, 'Ana', 0, v, '0').erro, v)
  const misto = r.salvarPalpites(d, [linha(d, 'Ana', 0, '1', '0'), linha(d, 'Bruno', 0, '1', '')])
  assert.ok(misto.erro)
  assert.equal(misto.dados, undefined)
  assert.ok(palpitar(d, 'Ana', 0, '', '').erro)
  assert.ok(palpitar(d, ' ', 0, '1', '0').erro)
})

test('um palpite por pessoa em cada partida, sem ligar para maiúsculas', () => {
  let d = palpitar(base(), 'Ana', 0, '1', '0').dados
  d = palpitar(d, ' ANA ', 0, '2', '0').dados
  assert.equal(d.palpites.length, 1)
  assert.equal(d.palpites[0].placarCasa, 2)
  d = palpitar(d, 'ana', 1, '2', '0').dados
  assert.deepEqual(r.listarParticipantes(d.palpites), ['Ana'])
  assert.equal(r.montarRanking(d)[0].palpites, 2)
})

test('apagar os dois números remove só aquele palpite', () => {
  let d = base()
  d = r.salvarPalpites(d, [linha(d, 'Ana', 0, '1', '0'), linha(d, 'Bruno', 0, '0', '0')]).dados
  d = palpitar(d, 'Ana', 0, '', '').dados
  assert.deepEqual(d.palpites.map((p) => p.participante), ['Bruno'])
})

test('pontos: exato 3, vencedor ou empate 1, erro 0; corrigir e desfazer recalculam', () => {
  let d = base()
  d = r.salvarPalpites(d, [
    linha(d, 'Ana', 0, '2', '1'), linha(d, 'Bruno', 0, '1', '0'), linha(d, 'Carla', 0, '0', '0'),
  ]).dados
  const jogoId = d.jogos[0].id
  const pontos = (x) => x.palpites.map((p) => r.calcularPontos(x.jogos[0], p))
  assert.deepEqual(pontos(d), [null, null, null])
  d = r.salvarResultado(d, { jogoId, placarCasa: '2', placarFora: '1' }).dados
  assert.deepEqual(pontos(d), [3, 1, 0])
  assert.ok(palpitar(d, 'Davi', 0, '1', '1').erro)
  d = r.salvarResultado(d, { jogoId, placarCasa: '1', placarFora: '1' }).dados
  assert.deepEqual(pontos(d), [0, 0, 1])
  assert.equal(r.montarRanking(d)[0].participante, 'Carla')
  assert.deepEqual(pontos(r.desfazerResultado(d, jogoId).dados), [null, null, null])
})

test('empatados dividem a posição e a seguinte é pulada', () => {
  let d = base()
  d = r.salvarPalpites(d, [
    linha(d, 'Davi', 0, '3', '1'), linha(d, 'Bruno', 0, '1', '0'),
    linha(d, 'Ana', 0, '2', '1'), linha(d, 'Carla', 0, '0', '0'), linha(d, 'Ana', 1, '1', '1'),
  ]).dados
  d = r.salvarResultado(d, { jogoId: d.jogos[0].id, placarCasa: '2', placarFora: '1' }).dados
  const ranking = r.montarRanking(d)
  assert.deepEqual(ranking.map((p) => [p.posicao, p.participante]), [[1, 'Ana'], [2, 'Bruno'], [2, 'Davi'], [4, 'Carla']])
  assert.deepEqual(ranking[0].forma, [3])
})

test('excluir partida leva só os palpites dela e mantém as cores', () => {
  let d = r.salvarJogo(base(), {
    timeCasa: 'Várzea FC', timeFora: 'Santos',
    cores: [{ nome: 'Várzea FC', base: '#112233', detalhe: '#ffffff', padrao: 'aros' }],
  }).dados
  d = r.salvarPalpites(d, [linha(d, 'Ana', 0, '1', '0'), linha(d, 'Ana', 1, '1', '0')]).dados
  const depois = r.removerJogo(d, d.jogos[0].id).dados
  assert.equal(depois.jogos.length, 2)
  assert.equal(depois.palpites.length, 1)
  assert.equal(depois.palpites[0].jogoId, depois.jogos[0].id)
  assert.equal(camisaDoTime('varzea fc', depois.cores).base, '#112233')
})

test('camisas: clubes conhecidos por nome ou apelido; cor inválida é ignorada', () => {
  assert.ok(clubeConhecido('atletico mineiro'))
  assert.ok(clubeConhecido('GRÊMIO'))
  assert.ok(!clubeConhecido('Várzea FC'))
  for (const nome of ['Várzea FC', '', 'constructor']) assert.match(camisaDoTime(nome, {}).base, /^#/)
  const d = r.salvarJogo(VAZIO, {
    timeCasa: 'A', timeFora: 'B', cores: [{ nome: 'A', base: 'red', detalhe: '#ffffff', padrao: 'lisa' }],
  }).dados
  assert.deepEqual(d.cores, {})
})

test('dados salvos voltam iguais, dados antigos abrem e dados estragados não derrubam o site', () => {
  const d = palpitar(base(), 'Ana', 0, '1', '0').dados
  assert.deepEqual(interpretar(JSON.stringify(d)), { dados: d, ok: true })
  const antigo = { jogos: [{ id: 1, timeCasa: 'A', timeFora: 'B' }], palpites: [] }
  assert.deepEqual(interpretar(JSON.stringify(antigo)), { dados: { ...antigo, cores: {}, ligas: [] }, ok: true })
  for (const ruim of ['{', 'null', '{}', '{"jogos":[null],"palpites":[]}']) {
    assert.deepEqual(interpretar(ruim), { dados: VAZIO, ok: false })
  }
})

test('dias: nomes, ordem dos grupos e jogo que já começou', () => {
  const agora = new Date('2026-12-28T17:00')
  assert.equal(nomearDia('2026-12-28', agora).titulo, 'Hoje')
  assert.equal(nomearDia('2026-12-28', agora).detalhe, 'segunda-feira, 28 de dezembro')
  assert.equal(nomearDia('2026-12-30', agora).curto, '30/12')
  assert.equal(nomearDia('2027-01-02', agora).titulo, '2 de janeiro de 2027')
  const jogos = [
    { id: 1 }, { id: 2, data: '2026-12-20T10:00' }, { id: 3, data: '2026-12-27T10:00' },
    { id: 4, data: '2026-12-29T10:00' }, { id: 5, data: '2026-12-28T20:00' }, { id: 6, data: '2026-12-28T16:00' },
  ]
  const grupos = agruparPorDia(jogos, agora)
  assert.deepEqual(grupos.map((g) => g.curto), ['Hoje', 'Amanhã', 'Sem data', 'Ontem', '20/12'])
  assert.deepEqual(grupos[0].jogos.map((j) => j.id), [6, 5])
  assert.equal(jaComecou(jogos[5], agora), true)
  assert.equal(jaComecou(jogos[4], agora), false)
  assert.equal(jaComecou(jogos[0], agora), false)
})
