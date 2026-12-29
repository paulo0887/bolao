import { useEffect, useState } from 'react'

// Hora atual, para os palpites fecharem sem recarregar a página. Renova a cada 30 segundos (ou no
// intervalo pedido), sempre no segundo redondo, para virar junto com o começo dos jogos.
export function useAgora(intervalo = 30000) {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    let relogio
    const marcar = () => {
      relogio = setTimeout(() => {
        setAgora(new Date())
        marcar()
      }, intervalo - (Date.now() % intervalo) + 20) // a folga evita acordar um instante antes
    }
    marcar()
    return () => clearTimeout(relogio)
  }, [intervalo])
  return agora
}
