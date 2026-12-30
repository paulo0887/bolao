import test from 'node:test'
import assert from 'node:assert/strict'
import { CORES_TURMA, coresDaTurma, ladoDoPlacar } from '../src/turma.js'

test('cada pessoa tem a sua cor até elas acabarem', () => {
  const chaves = CORES_TURMA.map((_, i) => `uid${i}`)
  assert.equal(new Set(coresDaTurma(chaves).values()).size, CORES_TURMA.length)
  assert.equal(coresDaTurma([...chaves, 'mais um', 'e outro']).size, CORES_TURMA.length + 2)
})

test('a cor não depende da ordem em que a turma chega', () => {
  const [a, b] = [coresDaTurma(['ana', 'bia', 'zé']), coresDaTurma(['zé', 'ana', 'bia', 'ana'])]
  assert.deepEqual([...a], [...b])
})

test('letra branca se lê sobre todas as cores', () => {
  const luz = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  for (const cor of CORES_TURMA) assert.ok(1.05 / (luz(cor) + 0.05) >= 4.5, cor)
})

test('lado da mesa: casa, empate ou visitante', () => {
  assert.equal(ladoDoPlacar({ placarCasa: 2, placarFora: 1 }), 1)
  assert.equal(ladoDoPlacar({ placarCasa: 0, placarFora: 0 }), 0)
  assert.equal(ladoDoPlacar({ placarCasa: 0, placarFora: 3 }), -1)
})
