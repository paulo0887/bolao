import { useEffect } from 'react'

// Nome da aba do navegador, para distinguir as telas no histórico e no leitor de tela.
export function useTitulo(texto) {
  useEffect(() => {
    document.title = texto ? `${texto} · Bolão` : 'Bolão'
  }, [texto])
}
