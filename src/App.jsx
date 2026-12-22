import CadastroJogos from './components/CadastroJogos'
import FormPalpite from './components/FormPalpite'
import './App.css'
import { MotionConfig } from 'motion/react'
import * as motion from 'motion/react-client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import ListaJogos from './components/ListaJogos'
import ListaPalpites from './components/ListaPalpites'
import ResultadoJogo from './components/ResultadoJogo'
import ListaResultados from './components/ListaResultados'
import Placar from './components/Placar'
import * as regras from './regras'
import { ordenarPorData } from './datas'
import { CHAVE, carregar, interpretar, salvar } from './armazenamento'

const ABAS = [
  { id: 'partidas',   label: 'Partidas' },
  { id: 'palpites',   label: 'Palpites' },
  { id: 'resultados', label: 'Resultados' },
]
const ABA_PLACAR = { id: 'placar', label: 'Placar' }

// No celular o placar vira uma aba; mesma largura usada no App.css.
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
  const [abaAtiva, setAbaAtiva] = useState('partidas')
  const celular = useSyncExternalStore(observarTela, () => telaPequena.matches)
  const { palpites } = dados
  const jogos = ordenarPorData(dados.jogos)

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

  const abas = celular ? [...ABAS, ABA_PLACAR] : ABAS
  const aba = !celular && abaAtiva === 'placar' ? 'partidas' : abaAtiva
  const placar = <Placar ranking={regras.montarRanking(dados)} />

  return (
    <MotionConfig reducedMotion="user">
    <div className="app-root">
      <header className="header">
        <div className="header-top">
          <img src="/favicon.svg" alt="" width="36" height="36" />
          <h1 className="header-title">Bolão</h1>
          <span className="header-sub">
            {jogos.length} partida{jogos.length !== 1 ? 's' : ''} · {palpites.length} palpite{palpites.length !== 1 ? 's' : ''}
          </span>
        </div>
        <nav className="nav">
          {abas.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setAbaAtiva(id)}
              aria-current={aba === id ? 'page' : undefined}
              className={`nav-btn${aba === id ? ' active' : ''}`}
            >
              {label}
              {aba === id && <motion.span layoutId="aba" className="nav-marca" transition={{ duration: 0.25 }} />}
            </button>
          ))}
        </nav>
      </header>

      <div className="layout">
        <main className="main-content">
          {aviso && <div className="alert alert-error" role="alert">{aviso}</div>}
          <motion.div
            key={aba}
            className="conteudo-aba"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
          {aba === 'partidas' && (
            <>
              <CadastroJogos onAdicionarJogo={aplicar(regras.salvarJogo)} />
              <ListaJogos
                jogos={jogos}
                palpites={palpites}
                onSalvar={aplicar(regras.salvarJogo)}
                onRemover={aplicar(regras.removerJogo)}
              />
            </>
          )}
          {aba === 'palpites' && (
            <>
              <FormPalpite jogos={jogos} adicionarPalpite={aplicar(regras.adicionarPalpite)} />
              <ListaPalpites
                palpites={palpites}
                jogos={jogos}
                calcularPontos={regras.calcularPontos}
                onEditar={aplicar(regras.editarPalpite)}
                onRemover={aplicar(regras.removerPalpite)}
              />
            </>
          )}
          {aba === 'resultados' && (
            <>
              <ResultadoJogo jogos={jogos} onRegistrarResultado={aplicar(regras.salvarResultado)} />
              <ListaResultados
                jogos={jogos}
                onSalvar={aplicar(regras.salvarResultado)}
                onDesfazer={aplicar(regras.desfazerResultado)}
              />
            </>
          )}
          {aba === 'placar' && <div className="card">{placar}</div>}
          </motion.div>
        </main>

        {!celular && <aside className="sidebar">{placar}</aside>}
      </div>
    </div>
    </MotionConfig>
  )
}

export default App
