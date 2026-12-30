// A cor do botão de cada pessoa. Todas dão boa leitura com letra branca por cima.
export const CORES_TURMA = [
  '#1b45d8', '#d4261f', '#0b7d56', '#b45309', '#c2256b', '#1d2433',
  '#0a7396', '#6d28a8', '#4d7c0f', '#5d6878', '#9f1239', '#7a4a1e',
]

const sortear = (chave) =>
  [...chave].reduce((total, letra) => (total * 31 + letra.codePointAt(0)) % 9973, 7) % CORES_TURMA.length

// { chave → cor }. A cor vem da própria chave, para ser a mesma em todos os aparelhos; quem cairia numa cor já
// usada fica com a próxima livre. Com mais gente do que cores, elas se repetem.
export function coresDaTurma(chaves) {
  const cores = new Map()
  let usadas = new Set()
  for (const chave of [...new Set(chaves)].sort()) {
    if (usadas.size === CORES_TURMA.length) usadas = new Set()
    let i = sortear(chave)
    while (usadas.has(i)) i = (i + 1) % CORES_TURMA.length
    usadas.add(i)
    cores.set(chave, CORES_TURMA[i])
  }
  return cores
}

// De que lado o placar está: 1 para o time da casa, 0 para empate, -1 para o visitante.
export const ladoDoPlacar = ({ placarCasa, placarFora }) => Math.sign(placarCasa - placarFora)
