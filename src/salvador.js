// Salva cada palpite sozinho. O que ainda não chegou ao servidor é um rascunho: { liga, nome, placarCasa, placarFora }.
// Sem React e sem Firebase aqui, para testar.
import { gols } from './regras.js'

export const placarVazio = (p) => p.placarCasa === '' && p.placarFora === ''
const lerPlacar = (p) => ({ placarCasa: gols(p.placarCasa), placarFora: gols(p.placarFora) })
const prontoParaSalvar = (r) => r.remover || Object.values(lerPlacar(r)).every((n) => n !== null)
export const mesmoPlacar = (a, b) =>
  Boolean(a && b) && String(a.placarCasa) === String(b.placarCasa) && String(a.placarFora) === String(b.placarFora)

const semChave = (mapa, chave) => Object.fromEntries(Object.entries(mapa).filter(([c]) => c !== chave))

// gravar(chave, liga, placar | null) devolve a mensagem de erro ou null, só depois que o servidor responde.
// guardar(chave, rascunho | null) mantém a cópia do aparelho.
export function criarSalvador({ iniciais = {}, gravar, guardar = () => {}, espera = 900, mostrarSalvo = 2500 }) {
  // situacoes: { chave: { tipo: 'salvando' | 'salvo' | 'erro', erro } }
  let estado = { rascunhos: iniciais, situacoes: {} }
  const relogios = new Map()
  const ouvintes = new Set()

  const trocar = (mudancas) => {
    estado = { ...estado, ...mudancas }
    ouvintes.forEach((avisar) => avisar())
  }
  const parar = (chave) => {
    clearTimeout(relogios.get(chave))
    relogios.delete(chave)
  }
  const marcar = (chave, situacao) =>
    trocar({ situacoes: situacao ? { ...estado.situacoes, [chave]: situacao } : semChave(estado.situacoes, chave) })
  const salvando = (chave) => estado.situacoes[chave]?.tipo === 'salvando'

  const salvar = async (chave) => {
    parar(chave)
    const rascunho = estado.rascunhos[chave]
    if (!rascunho || !prontoParaSalvar(rascunho) || salvando(chave)) return
    marcar(chave, { tipo: 'salvando' })
    let erro
    try {
      erro = await gravar(chave, rascunho.liga, rascunho.remover ? null : lerPlacar(rascunho))
    } catch {
      erro = 'Não deu para salvar. Tente de novo.'
    }
    // A pessoa mudou o placar enquanto o anterior era salvo: vale o novo.
    if (estado.rascunhos[chave] !== rascunho) {
      marcar(chave, null)
      if (!relogios.has(chave)) salvar(chave)
      return
    }
    if (erro) return marcar(chave, { tipo: 'erro', erro })
    guardar(chave, null)
    trocar({ rascunhos: semChave(estado.rascunhos, chave) })
    const salvo = { tipo: 'salvo' }
    marcar(chave, salvo)
    setTimeout(() => {
      if (estado.situacoes[chave] === salvo) marcar(chave, null)
    }, mostrarSalvo)
  }

  const escrever = (chave, rascunho) => {
    parar(chave)
    guardar(chave, rascunho)
    trocar({ rascunhos: { ...estado.rascunhos, [chave]: rascunho } })
    if (!salvando(chave)) marcar(chave, null)
  }

  return {
    ler: () => estado,
    observar: (avisar) => {
      ouvintes.add(avisar)
      return () => ouvintes.delete(avisar)
    },
    // Espera um instante antes de salvar, para dar tempo de digitar o segundo número ou corrigir.
    mudar(chave, rascunho) {
      escrever(chave, rascunho)
      if (prontoParaSalvar(rascunho)) relogios.set(chave, setTimeout(() => salvar(chave), espera))
    },
    remover(chave, rascunho) {
      escrever(chave, { ...rascunho, placarCasa: '', placarFora: '', remover: true })
      return salvar(chave)
    },
    descartar(chave) {
      parar(chave)
      guardar(chave, null)
      trocar({ rascunhos: semChave(estado.rascunhos, chave) })
      if (!salvando(chave)) marcar(chave, null)
    },
    // Ao sair da página: o que só esperava o instante vai já.
    despachar: () => Promise.all([...relogios.keys()].map(salvar)),
    // Ao abrir a página ou voltar a internet: tudo o que está completo.
    retomar: () => Promise.all(Object.keys(estado.rascunhos).map(salvar)),
  }
}

// O que dizer quando o jogo fechou e o rascunho ficou para trás. `valendo` é o palpite que o servidor tem.
// Devolve null se não há nada a contar.
export function descreverPerdido(rascunho, valendo, falhou = false) {
  const { nome } = rascunho
  const vale = valendo ? ` Vale o ${valendo.placarCasa} × ${valendo.placarFora} de antes.` : ''
  if (mesmoPlacar(rascunho, valendo)) return falhou ? `Não deu para confirmar o seu palpite em ${nome}. Confira se ele aparece no jogo.` : null
  if (placarVazio(rascunho)) return rascunho.remover && valendo ? `${nome} já fechou e o seu palpite não foi removido.${vale}` : null
  if (!prontoParaSalvar(rascunho)) return `${nome} fechou com um placar faltando. O seu palpite não foi salvo.${vale}`
  return `${nome} fechou antes de o seu ${rascunho.placarCasa} × ${rascunho.placarFora} ser salvo.${vale}`
}

// Só aproveita do aparelho o que tem o formato certo.
export function interpretarRascunhos(texto) {
  try {
    return Object.fromEntries(
      Object.entries(JSON.parse(texto) ?? {}).filter(([, r]) =>
        ['liga', 'nome', 'placarCasa', 'placarFora'].every((campo) => typeof r?.[campo] === 'string'))
    )
  } catch {
    return {}
  }
}
