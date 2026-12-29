// Regras de segurança no simulador. Rodar com `npm run test:seguranca`.
import assert from 'node:assert/strict'
import test, { after, before, beforeEach } from 'node:test'
import { readFileSync } from 'node:fs'
import { getDocs as consultarAvulso, collection as colecaoAvulsa, connectFirestoreEmulator, getFirestore } from 'firebase/firestore/lite'
import { deleteApp, initializeApp } from 'firebase/app'
import { assertFails as nega, assertSucceeds as deixa, initializeTestEnvironment } from '@firebase/rules-unit-testing'
import {
  collection, deleteDoc, doc, getDoc, getDocs, setDoc, Timestamp, updateDoc, writeBatch,
} from 'firebase/firestore'

let ambiente
const de = (uid) => ambiente.authenticatedContext(uid).firestore()
const horas = (n) => Timestamp.fromMillis(Date.now() + n * 3600000)
const CODIGO = 'GOL-7K4PQ'
const bolao = (mudancas) => ({ nome: 'Turma', dono: 'ana', codigo: CODIGO, ligas: ['ger.1'], cores: {}, ...mudancas })
const codigo = (mudancas) => ({ bolao: 'b1', nome: 'Turma', dono: 'ana', donoNome: 'Ana', ...mudancas })
const palpite = (db, uid, jogo) => doc(db, `boloes/b1/ligas/ger.1/jogos/${jogo}/palpites/${uid}`)
const placar = { placarCasa: 2, placarFora: 1 }

const criar = (db, dados = bolao(), cod = codigo()) => {
  const lote = writeBatch(db)
  lote.set(doc(db, 'boloes/b1'), dados)
  lote.set(doc(db, `codigos/${dados.codigo}`), cod)
  lote.set(doc(db, 'boloes/b1/participantes/ana'), { nome: 'Ana', codigo: dados.codigo })
  lote.set(doc(db, 'boloes/b1/ligas/ger.1'), { jogos: { aberto: { fecha: horas(1) }, fechado: { fecha: horas(-1) }, semData: { fecha: null } } })
  return lote.commit()
}
const entrar = (uid, cod = CODIGO) => setDoc(doc(de(uid), `boloes/b1/participantes/${uid}`), { nome: uid, codigo: cod })

before(async () => {
  ambiente = await initializeTestEnvironment({
    projectId: 'demo-bolao',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8085 },
  })
})
after(() => ambiente.cleanup())
beforeEach(async () => {
  await ambiente.clearFirestore()
  await criar(de('ana'))
  await entrar('bia')
})

test('criar: só em nome próprio e com o código junto', async () => {
  await ambiente.clearFirestore()
  await nega(criar(de('beto')))
  await nega(setDoc(doc(de('ana'), 'boloes/b1'), bolao()))
  await deixa(criar(de('ana')))
  await nega(setDoc(doc(de('beto'), `codigos/${CODIGO}`), codigo({ dono: 'beto' })))
})

test('código: abre quem conhece, ninguém lista, sem login não abre', async () => {
  await deixa(getDoc(doc(de('beto'), `codigos/${CODIGO}`)))
  await nega(getDocs(collection(de('beto'), 'codigos')))
  await nega(getDoc(doc(ambiente.unauthenticatedContext().firestore(), `codigos/${CODIGO}`)))
})

test('entrar: só com o código certo e só por si', async () => {
  await nega(entrar('beto', 'GOL-ERRAD'))
  await nega(setDoc(doc(de('beto'), 'boloes/b1/participantes/caio'), { nome: 'Caio', codigo: CODIGO }))
  await deixa(entrar('beto'))
})

test('quem é de fora não vê nada do bolão', async () => {
  const db = de('beto')
  for (const c of ['boloes/b1', 'boloes/b1/ligas/ger.1', 'boloes/b1/participantes/ana', 'boloes/b1/marcas/bia']) {
    await nega(getDoc(doc(db, c)))
  }
  await nega(getDocs(collection(db, 'boloes/b1/ligas/ger.1/jogos/fechado/palpites')))
  await nega(setDoc(palpite(db, 'beto', 'aberto'), placar))
  await nega(getDocs(collection(db, 'boloes')))
})

test('palpite: grava antes de fechar, não grava depois nem pelos outros', async () => {
  const db = de('bia')
  await deixa(setDoc(palpite(db, 'bia', 'aberto'), placar))
  await deixa(setDoc(palpite(db, 'bia', 'semData'), placar))
  await deixa(deleteDoc(palpite(db, 'bia', 'aberto')))
  await nega(setDoc(palpite(db, 'bia', 'fechado'), placar))
  await nega(deleteDoc(palpite(db, 'bia', 'fechado')))
  await nega(setDoc(palpite(db, 'bia', 'naoExiste'), placar))
  await nega(setDoc(palpite(db, 'ana', 'aberto'), placar))
  await nega(setDoc(palpite(de('ana'), 'bia', 'aberto'), placar)) // nem o dono
  for (const ruim of [{ placarCasa: -1, placarFora: 0 }, { placarCasa: 1.5, placarFora: 0 }, { placarCasa: 100, placarFora: 0 }, { ...placar, pontos: 9 }]) {
    await nega(setDoc(palpite(db, 'bia', 'aberto'), ruim))
  }
})

test('palpite fica escondido até fechar, até do dono', async () => {
  await setDoc(palpite(de('bia'), 'bia', 'aberto'), placar)
  await deixa(getDoc(palpite(de('bia'), 'bia', 'aberto')))
  await nega(getDoc(palpite(de('ana'), 'bia', 'aberto')))
  await nega(getDocs(collection(de('ana'), 'boloes/b1/ligas/ger.1/jogos/aberto/palpites')))
  await deixa(getDocs(collection(de('ana'), 'boloes/b1/ligas/ger.1/jogos/fechado/palpites')))
  await setDoc(doc(de('bia'), 'boloes/b1/meus/bia'), { palpites: {} })
  await nega(getDoc(doc(de('ana'), 'boloes/b1/meus/bia')))
})

// Por isso buscarPalpites usa a consulta avulsa: a conexão ao vivo fica com a hora em que abriu.
test('palpite se abre para quem já estava com a página aberta, e não aceita mais gravação', async () => {
  const fecha = Date.now() + 1500
  await ambiente.withSecurityRulesDisabled((c) =>
    setDoc(doc(c.firestore(), 'boloes/b1/ligas/ger.1'), { jogos: { logo: { fecha: Timestamp.fromMillis(fecha) } } }))
  const app = initializeApp({ projectId: 'demo-bolao' }, 'avulso')
  const avulso = getFirestore(app)
  connectFirestoreEmulator(avulso, '127.0.0.1', 8085, { mockUserToken: { sub: 'ana' } })
  const consultar = () => consultarAvulso(colecaoAvulsa(avulso, 'boloes/b1/ligas/ger.1/jogos/logo/palpites'))
  const bia = de('bia')
  await deixa(setDoc(palpite(bia, 'bia', 'logo'), placar))
  await nega(consultar())
  await new Promise((r) => setTimeout(r, fecha - Date.now() + 300))
  assert.equal((await deixa(consultar())).size, 1)
  await nega(setDoc(palpite(bia, 'bia', 'logo'), placar))
  await deleteApp(app)
})

test('só o dono muda ligas, jogos e código', async () => {
  await nega(setDoc(doc(de('bia'), 'boloes/b1/ligas/ger.1'), { jogos: {} }))
  await nega(updateDoc(doc(de('bia'), 'boloes/b1'), { ligas: [] }))
  await deixa(updateDoc(doc(de('ana'), 'boloes/b1'), { ligas: ['bra.1'] }))
  await nega(updateDoc(doc(de('ana'), 'boloes/b1'), { dono: 'bia' }))
})

test('remover: o dono tira os outros e, com o código trocado, a pessoa não volta', async () => {
  await nega(deleteDoc(doc(de('bia'), 'boloes/b1/participantes/ana')))
  await nega(deleteDoc(doc(de('ana'), 'boloes/b1/participantes/ana')))
  const db = de('ana')
  const lote = writeBatch(db)
  lote.delete(doc(db, 'boloes/b1/participantes/bia'))
  lote.delete(doc(db, 'boloes/b1/marcas/bia'))
  lote.delete(doc(db, `codigos/${CODIGO}`))
  lote.set(doc(db, 'codigos/GOL-NOVO2'), codigo())
  lote.update(doc(db, 'boloes/b1'), { codigo: 'GOL-NOVO2' })
  await deixa(lote.commit())
  await nega(getDoc(doc(de('bia'), 'boloes/b1')))
  await nega(entrar('bia'))
  await deixa(entrar('bia', 'GOL-NOVO2'))
  await deixa(deleteDoc(doc(de('bia'), 'boloes/b1/participantes/bia')))
})

test('apagar: só quem criou, e só depois de marcar o bolão como apagado', async () => {
  const [ana, bia] = [de('ana'), de('bia')]
  await deixa(setDoc(palpite(bia, 'bia', 'aberto'), placar))
  await deixa(setDoc(doc(bia, 'boloes/b1/meus/bia'), { palpites: { aberto: placar } }))
  const marcar = (db) => {
    const lote = writeBatch(db)
    lote.update(doc(db, 'boloes/b1'), { apagado: true })
    lote.delete(doc(db, `codigos/${CODIGO}`))
    return lote.commit()
  }

  // Com o bolão valendo, nem o dono mexe nos palpites dos outros ou apaga tudo de uma vez.
  await nega(deleteDoc(palpite(ana, 'bia', 'aberto')))
  await nega(getDocs(collection(ana, 'boloes/b1/meus')))
  await nega(deleteDoc(doc(ana, 'boloes/b1')))
  await nega(updateDoc(doc(bia, 'boloes/b1'), { apagado: true }))
  await nega(updateDoc(doc(ana, 'boloes/b1'), { apagado: true, nome: 'Outro' }))

  await deixa(marcar(ana))
  await nega(updateDoc(doc(ana, 'boloes/b1'), { apagado: false }))
  await nega(criar(ana))
  await nega(entrar('beto'))
  await nega(deleteDoc(doc(bia, 'boloes/b1')))
  await nega(deleteDoc(palpite(bia, 'ana', 'aberto')))

  await deixa(deleteDoc(doc(ana, 'boloes/b1/participantes/bia')))
  assert.equal((await deixa(getDocs(collection(ana, 'boloes/b1/meus')))).size, 1)
  await deixa(deleteDoc(palpite(ana, 'bia', 'aberto')))
  await deixa(deleteDoc(doc(ana, 'boloes/b1/meus/bia')))
  const fim = writeBatch(ana)
  for (const c of ['boloes/b1/ligas/ger.1', 'boloes/b1/participantes/ana', 'boloes/b1']) fim.delete(doc(ana, c))
  await deixa(fim.commit())
})

test('muitos palpites de várias ligas de uma vez', async () => {
  const dono = de('ana')
  const ligas = Array.from({ length: 13 }, (_, i) => `liga${i}`)
  for (const l of ligas) await setDoc(doc(dono, `boloes/b1/ligas/${l}`), { jogos: { x: { fecha: horas(1) }, y: { fecha: horas(1) } } })
  const db = de('bia')
  const lote = writeBatch(db)
  for (const l of ligas) for (const j of 'xy') lote.set(doc(db, `boloes/b1/ligas/${l}/jogos/${j}/palpites/bia`), placar)
  lote.set(doc(db, 'boloes/b1/meus/bia'), { palpites: {} })
  lote.set(doc(db, 'boloes/b1/marcas/bia'), { jogos: ['x', 'y'] })
  await deixa(lote.commit())
})
