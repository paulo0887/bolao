import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-600.css'
import '@fontsource/barlow-semi-condensed/latin-700.css'
import './App.css'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { MotionConfig } from 'motion/react'
import Classificacao from './components/Classificacao'
import FormPalpitesJogo from './components/FormPalpitesJogo'
import FormPartida from './components/FormPartida'
import FormResultado from './components/FormResultado'
import Janela from './components/Janela'
import PaginaJogos from './components/PaginaJogos'
import PaginaPalpitar from './components/PaginaPalpitar'
import * as regras from './regras'
import { CHAVE, carregar, interpretar, salvar } from './armazenamento'

const ABAS = [
  { id: 'jogos', label: 'Jogos', icone: <><path d="M3 5h18v14H3zM12 5v14" /><circle cx="12" cy="12" r="3" /></> },
  { id: 'palpitar', label: 'Palpitar', icone: <path d="M4 20l1-5L16 4l4 4L9 19z" /> },
]
const ABA_CLASSIFICACAO = {
  id: 'classificacao', label: 'Classificação', icone: <path d="M4 20v-7h5v7M9 20V5h6v15M15 20V10h5v10" />,
}

// No celular a classificação vira uma aba; mesma largura usada no App.css.
const telaPequena = window.matchMedia('(max-width: 800px)')
const observarTela = (avisar) => {
  telaPequena.addEventListener('change', avisar)
  return () => telaPequena.removeEventListener('change', avisar)
}

const AVISO_NAO_SALVOU = 'Não foi possível salvar neste navegador. As últimas mudanças vão sumir ao fechar a página.'

function App() {
  const [inicial] = useState(carregar)
  const [dados, setDados] = useState(inicial.dados)
  const [aviso, setAviso] = useState(inicial.aviso)
  const [abaAtiva, setAbaAtiva] = useState('jogos')
  const [janela, setJanela] = useState(null) // { tipo: 'partida' | 'palpites' | 'resultado', jogoId }
  const celular = useSyncExternalStore(observarTela, () => telaPequena.matches)

  // Mantém duas abas do navegador iguais, para uma não apagar o que a outra salvou.
  useEffect(() => {
    const aoMudar = (e) => {
      if (e.key === CHAVE || e.key === null) setDados(interpretar(e.newValue).dados)
    }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  // Aplica uma regra, salva e devolve a mensagem de erro (ou null se deu certo).
  const aplicar = (regra) => (argumento) => {
    const { dados: novos, erro } = regra(dados, argumento)
    if (erro) return erro
    if (!salvar(novos)) setAviso(AVISO_NAO_SALVOU)
    setDados(novos)
    return null
  }

  const abrir = (tipo, jogoId) => setJanela({ tipo, jogoId })
  const fechar = () => setJanela(null)
  const jogo = dados.jogos.find((j) => j.id === janela?.jogoId)

  const abas = celular ? [...ABAS, ABA_CLASSIFICACAO] : ABAS
  const aba = !celular && abaAtiva === 'classificacao' ? 'jogos' : abaAtiva
  const classificacao = <Classificacao ranking={regras.montarRanking(dados)} />

  return (
    <MotionConfig reducedMotion="user">
      <header>
        <div className="marca">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <h1>Bolão</h1>
        </div>
        <nav aria-label="Principal">
          {abas.map(({ id, label, icone }) => (
            <button key={id} type="button" aria-current={aba === id ? 'page' : undefined} onClick={() => setAbaAtiva(id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{icone}</svg>
              {label}
            </button>
          ))}
        </nav>
        <button type="button" className="botao" onClick={() => abrir('partida')}>Nova partida</button>
      </header>

      <div className="miolo">
        <main>
          {aviso && <div className="alert alert-error" role="alert">{aviso}</div>}
          {aba === 'jogos' && (
            <PaginaJogos
              dados={dados}
              onAbrir={abrir}
              onExcluir={aplicar(regras.removerJogo)}
              onDesfazer={aplicar(regras.desfazerResultado)}
            />
          )}
          {aba === 'palpitar' && (
            <PaginaPalpitar dados={dados} onSalvar={aplicar(regras.salvarPalpites)} onNovaPartida={() => abrir('partida')} />
          )}
          {aba === 'classificacao' && classificacao}
        </main>
        {!celular && <aside>{classificacao}</aside>}
      </div>

      {janela?.tipo === 'partida' && (
        <Janela titulo={jogo ? 'Editar partida' : 'Nova partida'} onFechar={fechar}>
          <FormPartida jogo={jogo} cores={dados.cores} onSalvar={aplicar(regras.salvarJogo)} onPronto={fechar} />
        </Janela>
      )}
      {janela?.tipo === 'resultado' && jogo && (
        <Janela titulo={jogo.resultado ? 'Corrigir placar' : 'Lançar resultado'} onFechar={fechar}>
          <FormResultado jogo={jogo} cores={dados.cores} onSalvar={aplicar(regras.salvarResultado)} onPronto={fechar} />
        </Janela>
      )}
      {janela?.tipo === 'palpites' && jogo && (
        <Janela titulo="Palpites do jogo" onFechar={fechar}>
          <FormPalpitesJogo jogo={jogo} dados={dados} onSalvar={aplicar(regras.salvarPalpites)} onPronto={fechar} />
        </Janela>
      )}
    </MotionConfig>
  )
}

export default App
