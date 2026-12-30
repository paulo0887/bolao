import { useSyncExternalStore } from 'react'

const observar = (avisar) => {
  window.addEventListener('hashchange', avisar)
  return () => window.removeEventListener('hashchange', avisar)
}

// #/ → meus bolões · #/criar · #/entrar/CODIGO · #/bolao/ID
export function useRota() {
  const hash = useSyncExternalStore(observar, () => window.location.hash)
  const [tela = '', valor = ''] = hash.replace(/^#\/?/, '').split('/')
  return { tela, valor: decodeURIComponent(valor) }
}

export const irPara = (caminho) => { window.location.hash = `#/${caminho}` }
export const linkDoBolao = (id) => `${window.location.origin}${window.location.pathname}#/bolao/${id}`
export const linkDoConvite = (codigo) => `${window.location.origin}${window.location.pathname}#/entrar/${codigo}`
