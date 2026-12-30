import test from 'node:test'
import assert from 'node:assert/strict'
import { jogoDeAbertura, proximoSemPalpite } from '../src/vez.js'

const agora = new Date('2027-01-10T16:00')
const jogo = (id, data, resto = {}) => ({
  id, externo: String(id), liga: 'bra.1', timeCasa: `Casa ${id}`, timeFora: `Fora ${id}`, data, semHora: false,
  situacao: null, resultado: null, fecha: data ? new Date(data).getTime() : null, ...resto,
})
const passado = jogo(1, '2027-01-09T16:00', { situacao: 'encerrado', resultado: { placarCasa: 1, placarFora: 0 } })
const rolando = jogo(2, '2027-01-10T15:30', { situacao: 'andamento' })
const palpitado = jogo(3, '2027-01-10T18:00')
const falta = jogo(4, '2027-01-10T20:00')
const outraFalta = jogo(5, '2027-01-11T11:00')
const adiado = jogo(6, '2027-01-10T17:00', { situacao: 'adiado', fecha: null })

test('a sala abre no jogo rolando, depois no que falta palpitar e depois no próximo', () => {
  const todos = [passado, rolando, adiado, palpitado, falta]
  assert.equal(jogoDeAbertura(todos, [falta], agora), rolando)
  assert.equal(jogoDeAbertura([passado, adiado, palpitado, falta], [falta], agora), falta)
  assert.equal(jogoDeAbertura([passado, adiado, palpitado], [], agora), palpitado)
})

test('sem jogo à frente, abre no último resultado', () => {
  const antigo = jogo(7, '2027-01-08T16:00', { situacao: 'encerrado', resultado: { placarCasa: 0, placarFora: 0 } })
  assert.equal(jogoDeAbertura([antigo, passado, jogo(8, null)], [], agora), passado)
  assert.equal(jogoDeAbertura([], [], agora), undefined)
})

test('"Próximo sem palpite" segue a fila e volta ao que ficou para trás', () => {
  const fila = [rolando, palpitado, falta, outraFalta]
  assert.equal(proximoSemPalpite(fila, [falta, outraFalta], rolando), falta)
  assert.equal(proximoSemPalpite(fila, [falta, outraFalta], falta), outraFalta)
  assert.equal(proximoSemPalpite(fila, [falta, outraFalta], outraFalta), falta)
  assert.equal(proximoSemPalpite(fila, [falta], falta), undefined)
})

test('acha o jogo sem palpite mesmo escondido pelo filtro de ligas', () => {
  assert.equal(proximoSemPalpite([rolando, palpitado], [falta], rolando), falta)
})
