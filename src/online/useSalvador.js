import { useEffect, useState, useSyncExternalStore } from 'react'
import { criarSalvador, interpretarRascunhos } from '../salvador'
import { gravarPalpites } from './banco'

const chaveLocal = (id, uid) => `bolao:rascunhos:${id}:${uid}`
function lerLocal(id, uid) {
  try {
    return interpretarRascunhos(localStorage.getItem(chaveLocal(id, uid)))
  } catch {
    return {}
  }
}

// Mexe em um rascunho de cada vez, lendo de novo antes: outra aba pode ter gravado o dela.
function guardarLocal(id, uid, chave, rascunho) {
  const todos = lerLocal(id, uid)
  if (rascunho) todos[chave] = rascunho
  else delete todos[chave]
  try {
    if (Object.keys(todos).length) localStorage.setItem(chaveLocal(id, uid), JSON.stringify(todos))
    else localStorage.removeItem(chaveLocal(id, uid))
  } catch { /* sem espaço: o palpite completo ainda vai para o servidor */ }
}

// Palpites que se salvam sozinhos, sem perder nada ao sair da página, recarregar ou ficar sem internet.
export function useSalvador(id, uid) {
  const [salvador] = useState(() => criarSalvador({
    iniciais: lerLocal(id, uid),
    gravar: (chave, liga, placar) => gravarPalpites(id, uid, [{ liga, chave, placar }]),
    guardar: (chave, rascunho) => guardarLocal(id, uid, chave, rascunho),
  }))

  useEffect(() => {
    const { despachar, retomar } = salvador
    const aoEsconder = () => { if (document.hidden) despachar() }
    retomar()
    window.addEventListener('online', retomar)
    window.addEventListener('pagehide', despachar)
    document.addEventListener('visibilitychange', aoEsconder)
    return () => {
      window.removeEventListener('online', retomar)
      window.removeEventListener('pagehide', despachar)
      document.removeEventListener('visibilitychange', aoEsconder)
      despachar()
    }
  }, [salvador])

  return { ...useSyncExternalStore(salvador.observar, salvador.ler), salvador }
}
