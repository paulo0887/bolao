import { useEffect, useState } from 'react'

// Hora atual, renovada a cada 30 segundos, para os palpites fecharem sem recarregar a página.
export function useAgora() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 30000)
    return () => clearInterval(relogio)
  }, [])
  return agora
}
