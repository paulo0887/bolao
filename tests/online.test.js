import test from 'node:test'
import assert from 'node:assert/strict'
import * as c from '../src/online/conversao.js'
import { montarRanking, palpiteFechado } from '../src/regras.js'
import { juntarJogos } from '../src/sincronizar.js'

const AGORA = new Date(2027, 0, 10, 12)
const H = 3600000
const jogo = (id, mudancas = {}) => ({
  id, externo: String(id), liga: 'ger.1', timeCasa: 'A', timeFora: 'B', data: '2027-01-10T16:00',
  semHora: false, situacao: null, resultado: null, resultadoManual: false, ...mudancas,
})
const mao = (id, mudancas) => ({ ...jogo(id, mudancas), externo: undefined, liga: undefined })
const PLACAR = { placarCasa: 2, placarFora: 1 }
const BOLAO = { cores: {}, ligas: ['ger.1'] }
const PESSOAS = [{ uid: 'u1', nome: 'Ana' }, { uid: 'u2', nome: 'Ana' }]
const montar = (jogos, mudancas = {}) => c.montarDados({
  bolao: BOLAO, ligas: c.paraBanco(jogos, AGORA), participantes: PESSOAS, marcas: {}, meus: {},
  revelados: {}, placares: {}, uid: 'u1', agora: AGORA, ...mudancas,
})

test('código: sorteado é válido e aceita jeitos diferentes de digitar', () => {
  for (let i = 0; i < 50; i++) assert.match(c.gerarCodigo(), /^GOL-[A-HJKMNP-Z2-9]{5}$/)
  for (const t of ['gol-7k4pq', ' GOL 7K4PQ ', '7k4pq', 'gol7k4pq', 'Entre: https://x.app/#/entrar/GOL-7K4PQ (código GOL-7K4PQ)']) {
    assert.equal(c.lerCodigo(t), 'GOL-7K4PQ', t)
  }
  for (const t of ['', 'gol', 'GOL-12', 'GOL-7K4PQZ', 'qualquer coisa']) assert.equal(c.lerCodigo(t), null, t)
})

test('hora de fechar: começo, fim do dia sem horário, adiado aberto, à mão pelo resultado', () => {
  const fecha = (j) => c.calcularFecha(j, AGORA)
  const inicio = new Date(2027, 0, 10, 16).getTime()
  assert.equal(fecha(jogo(1)), inicio)
  assert.equal(fecha(jogo(1, { semHora: true })), new Date(2027, 0, 10, 23, 59).getTime())
  assert.equal(fecha(jogo(1, { situacao: 'adiado' })), null)
  assert.equal(fecha(jogo(1, { situacao: 'andamento' })), AGORA.getTime()) // começou antes do previsto
  assert.equal(fecha(mao(1, { data: null })), null)
  assert.equal(fecha(mao(1, { data: null, resultado: PLACAR })), AGORA.getTime())
  assert.equal(fecha(mao(1, { data: null, resultado: PLACAR, fecha: 5 })), 5)
})

test('ida e volta do banco não muda nada nem grava à toa', () => {
  const jogos = [jogo(401), mao(1798486308077), mao(1798486308078, { data: null })]
  const gravado = c.paraBanco(jogos, AGORA)
  const lidos = c.doBanco(gravado)
  assert.deepEqual(lidos.map((j) => [j.id, j.externo, j.liga, j.data]), jogos.map((j) => [j.id, j.externo, j.liga, j.data]))
  assert.deepEqual(c.ligasAlteradas(gravado, c.paraBanco(lidos, new Date(AGORA.getTime() + H))), [])
  const depois = c.paraBanco([jogo(401, { resultado: PLACAR })], AGORA)
  assert.deepEqual(c.ligasAlteradas(gravado, depois).sort(), ['ger.1', c.OUTROS])
})

test('fechamento segue o servidor também para jogo cadastrado à mão', () => {
  const [j] = c.doBanco(c.paraBanco([mao(1)], AGORA))
  assert.equal(palpiteFechado(j, new Date(2027, 0, 10, 15, 59)), false)
  assert.equal(palpiteFechado(j, new Date(2027, 0, 10, 16)), true)
})

test('antes de fechar só o meu palpite; depois, o de todos que ainda participam', () => {
  const passado = jogo(1, { data: '2027-01-10T10:00', resultado: PLACAR })
  const d = montar([passado, jogo(2)], {
    marcas: { u1: ['1', '2'], u2: ['1', '2'], saiu: ['1', '2'] },
    meus: { 1: PLACAR, 2: PLACAR },
    revelados: { 1: { palpites: [{ uid: 'u1', ...PLACAR }, { uid: 'u2', placarCasa: 0, placarFora: 0 }, { uid: 'saiu', ...PLACAR }] } },
  })
  assert.deepEqual(d.palpites.map((p) => [p.jogoId, p.uid]), [[1, 'u1'], [1, 'u2'], [2, 'u1']])
  assert.deepEqual(d.quemPalpitou['2'], ['u1', 'u2'])
  // Duas pessoas com o mesmo nome não se misturam, e quem não palpitou aparece com zero.
  const ranking = montarRanking({ ...d, participantes: [...PESSOAS, { uid: 'u3', nome: 'Edu' }] })
  assert.deepEqual(ranking.map((p) => [p.chave, p.pontos]), [['u1', 3], ['u2', 0], ['u3', 0]])
})

test('jogo com palpite escondido não é apagado pela busca', () => {
  const passado = jogo(1, { data: '2027-01-10T10:00' })
  const semMarca = montar([passado])
  const comMarca = montar([passado], { marcas: { u2: ['1'] } })
  assert.equal(juntarJogos(semMarca, [], new Set(['ger.1']), AGORA).dados.jogos.length, 0)
  assert.equal(juntarJogos(comMarca, [], new Set(['ger.1']), AGORA).dados.jogos.length, 1)
})

test('placar buscado no aparelho vale até o do bolão chegar', () => {
  const passado = jogo(1, { data: '2027-01-10T10:00' })
  const placares = { 1: { situacao: 'encerrado', resultado: PLACAR } }
  assert.equal(montar([passado], { placares }).jogos[0].resultado.placarCasa, 2)
  const corrigido = { ...passado, resultado: { placarCasa: 0, placarFora: 0 }, resultadoManual: true }
  assert.equal(montar([corrigido], { placares }).jogos[0].resultado.placarCasa, 0)
})

test('palpites do formulário: valida, remove vazio e recusa jogo que começou', () => {
  const [aberto, fechado] = c.doBanco(c.paraBanco([jogo(1), jogo(2, { data: '2027-01-10T10:00' })], AGORA))
  const preparar = (jogoId, placarCasa, placarFora) => c.prepararPalpites([{ jogoId, placarCasa, placarFora }], [aberto, fechado], AGORA)
  assert.deepEqual(preparar(1, '2', '1').gravar, [{ liga: 'ger.1', chave: '1', placar: PLACAR }])
  assert.equal(preparar(1, '', '').gravar[0].placar, null)
  assert.ok(preparar(1, '2', '').erro)
  assert.ok(preparar(1, '-1', '0').erro)
  assert.match(preparar(2, '1', '0').erro, /já começou/)
})

test('apagar: acha todos os palpites, mesmo de jogo que já saiu da lista', () => {
  const meus = { u1: { 1: PLACAR, 9: PLACAR }, u2: { 2: PLACAR }, u3: {} }
  const ligas = { 'ger.1': { 1: {} }, outros: { 2: {} } }
  assert.deepEqual(c.listarPalpites(meus, ligas, ['ger.1', 'bra.1']), [
    { liga: 'ger.1', chave: '1', uid: 'u1' },
    { liga: 'ger.1', chave: '9', uid: 'u1' }, { liga: 'bra.1', chave: '9', uid: 'u1' }, { liga: 'outros', chave: '9', uid: 'u1' },
    { liga: 'outros', chave: '2', uid: 'u2' },
  ])
})
