import { useState } from 'react'
import { acharPalpite } from './regras'

const VAZIO = { placarCasa: '', placarFora: '' }
const estaVazio = (v) => v.placarCasa === '' && v.placarFora === ''

// Edição de vários palpites de uma vez. linhas: [{ id, participante, jogoId }].
// Só o que a pessoa mexeu é salvo, e apagar um palpite existente pede confirmação.
export function useEditorPalpites({ linhas, palpites, onSalvar, onPronto }) {
  const [mudancas, setMudancas] = useState({})
  const [erro, setErro] = useState(null)
  const [confirmar, setConfirmar] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const salvo = (l) => acharPalpite(palpites, l.participante, l.jogoId)
  const valor = (l) => {
    if (mudancas[l.id]) return mudancas[l.id]
    const p = salvo(l)
    return p ? { placarCasa: String(p.placarCasa), placarFora: String(p.placarFora) } : VAZIO
  }
  const mudar = (l, novo) => {
    setConfirmar(false)
    setMudancas({ ...mudancas, [l.id]: novo })
  }

  const alteradas = linhas.filter((l) => mudancas[l.id])
  const removidos = alteradas.filter((l) => estaVazio(mudancas[l.id]) && salvo(l)).length

  // `onSalvar` devolve a mensagem de erro ou null; no bolão online, só depois que o servidor responde.
  const salvar = async () => {
    setSalvando(true)
    const falha = await onSalvar(alteradas.map((l) => ({ ...l, ...mudancas[l.id] })))
    setSalvando(false)
    setErro(falha)
    setConfirmar(false)
    if (falha) return
    setMudancas({})
    onPronto()
  }

  const enviar = (e) => {
    e.preventDefault()
    if (salvando) return
    setErro(null)
    if (removidos > 0) setConfirmar(true)
    else salvar()
  }

  const confirmacao = confirmar && {
    pergunta: removidos === 1 ? 'Um palpite ficou vazio e será removido.' : `${removidos} palpites ficaram vazios e serão removidos.`,
    acao: 'Salvar assim',
    onConfirmar: salvar,
    onCancelar: () => setConfirmar(false),
  }

  return { valor, mudar, enviar, erro, setErro, confirmacao, salvando, mudou: alteradas.length > 0 }
}
