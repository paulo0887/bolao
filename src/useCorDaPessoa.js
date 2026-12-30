import { createContext, use } from 'react'
import { coresDaTurma } from './turma'

// Quem abre o bolão informa as cores de todos com <CoresTurma value={coresDaTurma(chaves)}>.
export const CoresTurma = createContext(new Map())

export function useCorDaPessoa(chave) {
  const cores = use(CoresTurma)
  return cores.get(chave) ?? coresDaTurma([chave]).get(chave)
}
