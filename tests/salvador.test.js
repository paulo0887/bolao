import test from 'node:test'
import assert from 'node:assert/strict'
import { criarSalvador, descreverPerdido, interpretarRascunhos } from '../src/salvador.js'

const r = (placarCasa, placarFora, mais) => ({ liga: 'ger.1', nome: 'A × B', placarCasa, placarFora, ...mais })
const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms))

// Espera acontecer, em vez de adivinhar o tempo: num computador ocupado os relógios atrasam.
async function ate(aconteceu) {
  const limite = Date.now() + 2000
  while (!aconteceu() && Date.now() < limite) await dormir(2)
}

function montar({ respostas = [], iniciais, demora = 0 } = {}) {
  const [gravados, guardados] = [[], { ...iniciais }]
  const salvador = criarSalvador({
    iniciais, espera: 10, mostrarSalvo: 80,
    gravar: async (...pedido) => {
      gravados.push(pedido)
      await dormir(demora)
      return respostas.shift() ?? null
    },
    guardar: (chave, rascunho) => { if (rascunho) guardados[chave] = rascunho; else delete guardados[chave] },
  })
  return { salvador, gravados, guardados }
}

test('salva sozinho, uma vez só, depois de uma pausa', async () => {
  const { salvador, gravados, guardados } = montar()
  salvador.mudar('1', r('1', '0'))
  salvador.mudar('1', r('10', '0'))
  assert.deepEqual(gravados, [])
  assert.equal(guardados['1'].placarCasa, '10') // já está seguro no aparelho
  await ate(() => salvador.ler().situacoes['1']?.tipo === 'salvo')
  assert.deepEqual(gravados, [['1', 'ger.1', { placarCasa: 10, placarFora: 0 }]])
  assert.deepEqual(guardados, {})
  assert.deepEqual(salvador.ler().rascunhos, {})
  assert.equal(salvador.ler().situacoes['1'].tipo, 'salvo')
  await ate(() => !salvador.ler().situacoes['1'])
  assert.deepEqual(salvador.ler().situacoes, {})
})

test('placar pela metade fica guardado e não impede salvar os outros', async () => {
  const { salvador, gravados, guardados } = montar()
  salvador.mudar('1', r('2', ''))
  salvador.mudar('2', r('0', '0'))
  await dormir(30)
  assert.deepEqual(gravados.map(([chave]) => chave), ['2'])
  assert.deepEqual(Object.keys(guardados), ['1'])
})

test('mudança feita durante o salvamento também é salva', async () => {
  const { salvador, gravados } = montar({ demora: 60 })
  salvador.mudar('1', r('1', '0'))
  await ate(() => gravados.length === 1)
  salvador.mudar('1', r('2', '0'))
  await ate(() => gravados.length === 2 && !salvador.ler().rascunhos['1'])
  assert.deepEqual(gravados.map(([, , p]) => p.placarCasa), [1, 2])
  assert.deepEqual(salvador.ler().rascunhos, {})
})

test('com erro o rascunho continua e dá para tentar de novo', async () => {
  const { salvador, guardados } = montar({ respostas: ['Sem internet'] })
  salvador.mudar('1', r('1', '0'))
  await ate(() => salvador.ler().situacoes['1']?.tipo === 'erro')
  assert.deepEqual(salvador.ler().situacoes['1'], { tipo: 'erro', erro: 'Sem internet' })
  assert.ok(guardados['1'])
  await salvador.retomar()
  assert.deepEqual(guardados, {})
})

test('sair da página salva na hora; voltar retoma o que ficou', async () => {
  const a = montar()
  a.salvador.mudar('1', r('1', '0'))
  await a.salvador.despachar()
  assert.equal(a.gravados.length, 1)
  const b = montar({ iniciais: { 1: r('3', '1'), 2: r('3', '') } })
  await b.salvador.retomar()
  assert.deepEqual(b.gravados.map(([chave]) => chave), ['1'])
})

test('campos vazios não apagam o palpite; remover apaga', async () => {
  const { salvador, gravados } = montar()
  salvador.mudar('1', r('', ''))
  await dormir(20)
  assert.deepEqual(gravados, [])
  await salvador.remover('1', r('', ''))
  assert.deepEqual(gravados, [['1', 'ger.1', null]])
})

test('aviso do que se perdeu quando o jogo fechou', () => {
  const antes = { placarCasa: 0, placarFora: 0 }
  assert.match(descreverPerdido(r('2', '1')), /antes de o seu 2 × 1 ser salvo\.$/)
  assert.match(descreverPerdido(r('2', '1'), antes), /Vale o 0 × 0 de antes/)
  assert.match(descreverPerdido(r('2', '')), /placar faltando/)
  assert.equal(descreverPerdido(r('0', '0'), antes), null)
  assert.match(descreverPerdido(r('0', '0'), antes, true), /confirmar/)
  assert.equal(descreverPerdido(r('', ''), antes), null)
  assert.match(descreverPerdido(r('', '', { remover: true }), antes), /não foi removido/)
})

test('rascunhos do aparelho: aproveita só o que está inteiro', () => {
  assert.deepEqual(interpretarRascunhos(null), {})
  assert.deepEqual(interpretarRascunhos('{quebrado'), {})
  assert.deepEqual(Object.keys(interpretarRascunhos(JSON.stringify({ 1: r('1', ''), 2: { nome: 'x' }, 3: null }))), ['1'])
})
