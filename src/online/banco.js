// Tudo o que lê e grava no banco online. As permissões ficam no firestore.rules.
import {
  Timestamp, arrayRemove, arrayUnion, collection, deleteField, doc, getDoc, getDocsFromServer, onSnapshot, serverTimestamp,
  setDoc, writeBatch,
} from 'firebase/firestore'
import { collection as colecaoAvulsa, getDocs as consultarAvulso } from 'firebase/firestore/lite'
import { db, dbAvulso } from './firebase'
import { LIGAS } from '../ligas'
import { gerarCodigo, ligasAlteradas, listarPalpites, paraBanco } from './conversao'

const refBolao = (b) => doc(db, 'boloes', b)
const refCodigo = (c) => doc(db, 'codigos', c)
const refPessoa = (b, u) => doc(db, 'boloes', b, 'participantes', u)
const refMeus = (b, u) => doc(db, 'boloes', b, 'meus', u)
const refMarcas = (b, u) => doc(db, 'boloes', b, 'marcas', u)
const refLiga = (b, l) => doc(db, 'boloes', b, 'ligas', l)
const refAtalho = (u, b) => doc(db, 'usuarios', u, 'boloes', b)
const caminhoPalpites = (b, l, j) => `boloes/${b}/ligas/${l}/jogos/${j}/palpites`

const paraData = (ms) => (ms === null ? null : Timestamp.fromMillis(ms))
const paraMs = (data) => data?.toMillis() ?? null
const trocarDatas = (mapa, trocar) =>
  Object.fromEntries(
    Object.entries(mapa).map(([k, j]) => [k, { ...j, inicio: trocar(j.inicio), fecha: trocar(j.fecha) }])
  )

const SEM_RESPOSTA = 'Não deu para confirmar. Confira a internet e tente de novo.'

// Executa uma gravação e devolve a mensagem de erro, ou null se o servidor confirmou.
async function tentar(acao, semPermissao = 'Você não tem mais permissão para fazer isso.') {
  let espera
  const demora = new Promise((resolver) => { espera = setTimeout(() => resolver(SEM_RESPOSTA), 15000) })
  try {
    return await Promise.race([acao().then(() => null), demora])
  } catch (erro) {
    return erro.code === 'permission-denied' ? semPermissao : SEM_RESPOSTA
  } finally {
    clearTimeout(espera)
  }
}

export function observarMeusBoloes(uid, avisar, falhar) {
  return onSnapshot(collection(db, 'usuarios', uid, 'boloes'), (r) => {
    const lista = r.docs.map((d) => ({ id: d.id, nome: d.data().nome }))
    avisar(lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')))
  }, falhar)
}

// Acompanha tudo de um bolão ao vivo. `avisar` recebe um pedaço por vez.
export function observarBolao(bolao, uid, avisar, falhar) {
  const porId = (r, ler) => Object.fromEntries(r.docs.map((d) => [d.id, ler(d.data())]))
  const parar = [
    onSnapshot(refBolao(bolao), (d) => (d.exists() ? avisar({ bolao: d.data() }) : falhar()), falhar),
    onSnapshot(collection(db, 'boloes', bolao, 'participantes'), (r) =>
      avisar({ participantes: r.docs.map((d) => ({ uid: d.id, nome: d.data().nome })) }), falhar),
    onSnapshot(collection(db, 'boloes', bolao, 'marcas'), (r) => avisar({ marcas: porId(r, (d) => d.jogos) }), falhar),
    onSnapshot(collection(db, 'boloes', bolao, 'ligas'), (r) =>
      avisar({ ligas: porId(r, (d) => trocarDatas(d.jogos, paraMs)) }), falhar),
    onSnapshot(refMeus(bolao, uid), (d) => avisar({ meus: d.data()?.palpites ?? {} }), falhar),
  ]
  return () => parar.forEach((p) => p())
}

// Precisa ser consulta avulsa: na conexão ao vivo a regra usa a hora em que ela abriu, e quem já estava
// com a página aberta antes de o jogo começar continuaria sem permissão para ver os palpites.
export async function buscarPalpites(bolao, liga, chave) {
  const r = await consultarAvulso(colecaoAvulsa(dbAvulso, caminhoPalpites(bolao, liga, chave)))
  return r.docs.map((d) => ({ uid: d.id, ...d.data() }))
}

function gravarCodigo(lote, bolao, codigo, { nome, uid, donoNome }) {
  lote.set(refCodigo(codigo), { bolao, nome, dono: uid, donoNome })
}

export async function criarBolao({ uid, nome, pessoa, ligas }) {
  const id = doc(collection(db, 'boloes')).id
  const criar = () => {
    const codigo = gerarCodigo()
    const lote = writeBatch(db)
    lote.set(refBolao(id), { nome, dono: uid, codigo, ligas, cores: {}, criadoEm: serverTimestamp() })
    gravarCodigo(lote, id, codigo, { nome, uid, donoNome: pessoa })
    lote.set(refPessoa(id, uid), { nome: pessoa, codigo, entrouEm: serverTimestamp() })
    lote.set(refAtalho(uid, id), { nome })
    return lote.commit()
  }
  // Uma segunda tentativa cobre o caso raro de o código sorteado já existir.
  const erro = await tentar(() => criar().catch(criar), 'Não deu para criar o bolão. Tente de novo.')
  return erro ? { erro } : { id }
}

export async function abrirCodigo(codigo) {
  let achado = null
  const erro = await tentar(async () => { achado = await getDoc(refCodigo(codigo)) })
  if (erro) return { erro }
  if (!achado.exists()) return { erro: 'Nenhum bolão com esse código. Confira com quem te convidou.' }
  return { convite: { codigo, ...achado.data() } }
}

export async function entrarNoBolao({ uid, pessoa, convite: { bolao, codigo, nome } }) {
  // Quem não participa não pode nem ler o próprio registro: o erro aqui quer dizer "ainda não entrou".
  const jaEntrou = await getDoc(refPessoa(bolao, uid)).then((d) => d.exists(), () => false)
  return tentar(async () => {
    const lote = writeBatch(db)
    if (!jaEntrou) lote.set(refPessoa(bolao, uid), { nome: pessoa, codigo, entrouEm: serverTimestamp() })
    lote.set(refAtalho(uid, bolao), { nome })
    await lote.commit()
    // Quem saiu e voltou ainda tem os palpites de antes: a turma precisa saber de novo que eles existem.
    const antigos = Object.keys((await getDoc(refMeus(bolao, uid))).data()?.palpites ?? {})
    if (antigos.length) await setDoc(refMarcas(bolao, uid), { jogos: arrayUnion(...antigos) }, { merge: true })
  }, 'Este código foi trocado. Peça o novo a quem te convidou.')
}

export function sairDoBolao(bolao, uid) {
  return tentar(() => {
    const lote = writeBatch(db)
    lote.delete(refMarcas(bolao, uid))
    lote.delete(refPessoa(bolao, uid))
    lote.delete(refAtalho(uid, bolao))
    return lote.commit()
  })
}

const POR_LOTE = 400 // o banco aceita até 500 gravações por vez

// Só o dono. Primeiro marca o bolão, o que já o fecha para todos; depois limpa. Se parar no meio, dá para chamar de novo.
export async function apagarBolao(id, uid) {
  const parte = async (nome) => (await getDocsFromServer(collection(db, 'boloes', id, nome))).docs
  const apagar = (refs) => tentar(() => {
    const lote = writeBatch(db)
    refs.forEach((r) => lote.delete(r))
    return lote.commit()
  })
  const marcar = () => tentar(async () => {
    const bolao = (await getDoc(refBolao(id))).data()
    if (bolao.apagado) return
    const lote = writeBatch(db)
    lote.update(refBolao(id), { apagado: true })
    lote.delete(refCodigo(bolao.codigo))
    await lote.commit()
  })
  // Quem participa sai antes de tudo, para ninguém gravar mais nada enquanto os dados somem.
  const tirarPessoas = async () => (await parte('participantes')).filter((d) => d.id !== uid).map((d) => d.ref)
  const juntarDados = async () => {
    const [meus, ligas, marcas] = await Promise.all(['meus', 'ligas', 'marcas'].map(parte))
    const porId = (docs, campo) => Object.fromEntries(docs.map((d) => [d.id, d.data()[campo] ?? {}]))
    const palpites = listarPalpites(porId(meus, 'palpites'), porId(ligas, 'jogos'), LIGAS.map((l) => l.id))
    return [
      ...palpites.map((p) => doc(db, caminhoPalpites(id, p.liga, p.chave), p.uid)),
      // Por último: é por elas que se acham os palpites.
      ...[...meus, ...marcas, ...ligas].map((d) => d.ref),
    ]
  }
  const ultimos = async () => [refPessoa(id, uid), refAtalho(uid, id), refBolao(id)]

  const falha = await marcar()
  if (falha) return falha
  for (const etapa of [tirarPessoas, juntarDados, ultimos]) {
    let refs = []
    const erroAoLer = await tentar(async () => { refs = await etapa() })
    if (erroAoLer) return erroAoLer
    for (let i = 0; i < refs.length; i += POR_LOTE) {
      const erro = await apagar(refs.slice(i, i + POR_LOTE))
      if (erro) return erro
    }
  }
  return null
}

export const esquecerBolao = (uid, bolao) =>
  tentar(() => { const lote = writeBatch(db); lote.delete(refAtalho(uid, bolao)); return lote.commit() })

// Troca o código e, se `remover` vier, tira a pessoa junto, para ela não voltar com o código antigo.
export function trocarCodigo(id, bolao, donoNome, remover) {
  return tentar(() => {
    const codigo = gerarCodigo()
    const lote = writeBatch(db)
    lote.delete(refCodigo(bolao.codigo))
    gravarCodigo(lote, id, codigo, { nome: bolao.nome, uid: bolao.dono, donoNome })
    lote.update(refBolao(id), { codigo })
    if (remover) {
      lote.delete(refPessoa(id, remover))
      lote.delete(refMarcas(id, remover))
    }
    return lote.commit()
  })
}

// Só o dono: grava as ligas, os jogos e as cores que mudaram.
export function gravarJogos(id, bolao, ligasAntes, dados, agora = new Date()) {
  const depois = paraBanco(dados.jogos, agora)
  const alteradas = ligasAlteradas(ligasAntes, depois)
  const mudouBolao =
    bolao.ligas.join() !== dados.ligas.join() ||
    Object.entries(dados.cores).some(([time, c]) => {
      const salva = bolao.cores[time]
      return salva?.base !== c.base || salva.detalhe !== c.detalhe || salva.padrao !== c.padrao
    })
  if (alteradas.length === 0 && !mudouBolao) return Promise.resolve(null)
  return tentar(() => {
    const lote = writeBatch(db)
    for (const liga of alteradas) {
      if (depois[liga]) lote.set(refLiga(id, liga), { jogos: trocarDatas(depois[liga], paraData) })
      else lote.delete(refLiga(id, liga))
    }
    if (mudouBolao) lote.update(refBolao(id), { ligas: dados.ligas, cores: dados.cores })
    return lote.commit()
  })
}

export function gravarPalpites(bolao, uid, lista) {
  return tentar(() => {
    const lote = writeBatch(db)
    const [com, sem] = [lista.filter((p) => p.placar), lista.filter((p) => !p.placar)]
    for (const { liga, chave, placar } of lista) {
      const ref = doc(db, caminhoPalpites(bolao, liga, chave), uid)
      if (placar) lote.set(ref, placar)
      else lote.delete(ref)
    }
    const meus = Object.fromEntries(lista.map(({ chave, placar }) => [chave, placar ?? deleteField()]))
    lote.set(refMeus(bolao, uid), { palpites: meus }, { merge: true })
    const marcar = (operacao, itens) => {
      if (itens.length) lote.set(refMarcas(bolao, uid), { jogos: operacao(...itens.map((p) => p.chave)) }, { merge: true })
    }
    marcar(arrayUnion, com)
    marcar(arrayRemove, sem)
    return lote.commit()
  }, 'Algum desses jogos acabou de começar. Confira a lista e salve de novo.')
}

export const mudarNome = (bolao, uid, nome) => tentar(() => setDoc(refPessoa(bolao, uid), { nome }, { merge: true }))
