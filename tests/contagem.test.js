import test from 'node:test'
import assert from 'node:assert/strict'
import { contarTempo } from '../src/contagem.js'

const jogo = { data: '2026-12-29T16:30' }
const texto = (h, m, s = 0, mudancas) => contarTempo({ ...jogo, ...mudancas }, new Date(2026, 11, 29, h, m, s))?.texto

test('contador: horas, minutos, segundos e singular', () => {
  assert.equal(texto(14, 25), 'Faltam 2 h 05 min')
  assert.equal(texto(13, 30), 'Faltam 3 h')
  assert.equal(texto(15, 20), 'Falta 1 h 10 min')
  assert.equal(texto(15, 31), 'Faltam 59 min')
  assert.equal(texto(16, 20, 1), 'Faltam 9 min 59 s')
  assert.equal(texto(16, 28, 55), 'Falta 1 min 05 s')
  assert.equal(texto(16, 29, 59), 'Falta 1 s')
  assert.equal(texto(16, 30), 'Começando')
})

test('contador: não aparece a mais de um dia, sem horário, adiado ou cancelado', () => {
  assert.equal(contarTempo(jogo, new Date(2026, 11, 28, 16, 29)), null)
  assert.equal(contarTempo(jogo, new Date(2026, 11, 28, 16, 30)).texto, 'Faltam 24 h')
  for (const m of [{ semHora: true }, { situacao: 'adiado' }, { situacao: 'cancelado' }, { data: null }]) {
    assert.equal(texto(15, 0, 0, m), undefined)
  }
})
