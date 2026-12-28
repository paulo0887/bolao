// Guarda o bolão no próprio navegador (localStorage).
import { corValida } from './regras.js'

export const CHAVE = 'bolao:v1'
const CHAVE_COPIA = 'bolao:v1:copia-com-erro'

const vazio = () => ({ jogos: [], palpites: [], cores: {} })
const ehGol = (n) => Number.isInteger(n) && n >= 0 && n <= 99
const ehPlacar = (p) => ehGol(p?.placarCasa) && ehGol(p?.placarFora)

const ehJogo = (j) =>
  Number.isFinite(j?.id) && typeof j.timeCasa === 'string' && typeof j.timeFora === 'string' &&
  (j.resultado == null || ehPlacar(j.resultado))

const ehPalpite = (p, jogos) =>
  Number.isFinite(p?.id) && typeof p.participante === 'string' && ehPlacar(p) &&
  jogos.some((j) => j.id === p.jogoId)

export function interpretar(texto) {
  if (texto === null) return { dados: vazio(), ok: true }
  try {
    // `cores` não existe nos dados salvos por versões antigas.
    const { jogos, palpites, cores = {} } = JSON.parse(texto)
    const jogosBons = jogos.filter(ehJogo)
    const palpitesBons = palpites.filter((p) => ehPalpite(p, jogosBons))
    const coresBoas = Object.entries(cores).filter(([, cor]) => corValida(cor))
    return {
      dados: { jogos: jogosBons, palpites: palpitesBons, cores: Object.fromEntries(coresBoas) },
      ok:
        jogosBons.length === jogos.length &&
        palpitesBons.length === palpites.length &&
        coresBoas.length === Object.keys(cores).length,
    }
  } catch {
    return { dados: vazio(), ok: false }
  }
}

export function carregar() {
  try {
    const texto = localStorage.getItem(CHAVE)
    const { dados, ok } = interpretar(texto)
    if (ok) return { dados, aviso: null }
    // Guarda o original antes que o próximo salvamento passe por cima.
    localStorage.setItem(CHAVE_COPIA, texto)
    return { dados, aviso: 'Parte dos dados salvos não pôde ser lida. Guardamos uma cópia do original neste navegador.' }
  } catch {
    return { dados: vazio(), aviso: 'Este navegador não permite salvar os dados. Eles vão sumir ao fechar a página.' }
  }
}

export function salvar(dados) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados))
    return true
  } catch {
    return false
  }
}
