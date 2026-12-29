import { useSyncExternalStore } from 'react'

// No celular a classificação vira uma aba; mesma largura usada no App.css.
const telaPequena = window.matchMedia('(max-width: 800px)')
const observar = (avisar) => {
  telaPequena.addEventListener('change', avisar)
  return () => telaPequena.removeEventListener('change', avisar)
}

export const useCelular = () => useSyncExternalStore(observar, () => telaPequena.matches)
