import CadastroJogos from './components/CadastroJogos'
import FormPalpite from './components/FormPalpite'
import './App.css'
import { useState } from 'react'
import ListaJogos from './components/ListaJogos'
import ListaPalpites from './components/ListaPalpites'
import ResultadoJogo from './components/ResultadoJogo'
import Placar from './components/Placar'

const ABAS = [
  { id: 'partidas',   label: 'Partidas' },
  { id: 'palpites',   label: 'Palpites' },
  { id: 'resultados', label: 'Resultados' },
]

function App() {
  const [jogos, setJogos] = useState([]);
  const [palpites, setPalpites] = useState([]);
  const [abaAtiva, setAbaAtiva] = useState('partidas');

  const adicionarPalpite = (novoPalpite) => {
    setPalpites((prev) => [...prev, novoPalpite]);
  };

  const adicionarJogo = (novoJogo) => {
    setJogos([...jogos, { ...novoJogo, id: Date.now() }]);
  };

  const registrarResultado = ({ jogoId, placarCasa, placarFora }) => {
    setJogos((prev) =>
      prev.map((jogo) =>
        jogo.id === jogoId
          ? { ...jogo, resultado: { placarCasa, placarFora } }
          : jogo
      )
    );
  };

  const calcularPontos = (palpite) => {
    const jogo = jogos.find((j) => j.id === palpite.jogoId);
    if (!jogo || !jogo.resultado) return null;
    const r = jogo.resultado;
    if (palpite.placarCasa === r.placarCasa && palpite.placarFora === r.placarFora) return 3;
    const vencedorPalpite = Math.sign(palpite.placarCasa - palpite.placarFora);
    const vencedorReal = Math.sign(r.placarCasa - r.placarFora);
    if (vencedorPalpite === vencedorReal) return 1;
    return 0;
  };

  const deletarPalpite = (index) => {
    setPalpites((prev) => prev.filter((_, i) => i !== index));
  };

  const editarPalpite = (index, palpiteAtualizado) => {
    setPalpites((prev) =>
      prev.map((p, i) => (i === index ? palpiteAtualizado : p))
    );
  };

  return (
    <div className="app-root">
      <header className="header">
        <div className="header-top">
          <div className="logo-mark">
            <svg viewBox="0 0 24 24" fill="white" width="18" height="18">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
            </svg>
          </div>
          <span className="header-title">Bolão</span>
          <span className="header-sub">
            {jogos.length} partida{jogos.length !== 1 ? 's' : ''} · {palpites.length} palpite{palpites.length !== 1 ? 's' : ''}
          </span>
        </div>
        <nav className="nav">
          {ABAS.map((aba) => (
            <button
              key={aba.id}
              onClick={() => setAbaAtiva(aba.id)}
              className={`nav-btn${abaAtiva === aba.id ? ' active' : ''}`}
            >
              {aba.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="layout">
        <main className="main-content">
          {abaAtiva === 'partidas' && (
            <>
              <CadastroJogos onAdicionarJogo={adicionarJogo} />
              <ListaJogos jogos={jogos} />
            </>
          )}
          {abaAtiva === 'palpites' && (
            <>
              <FormPalpite jogos={jogos} palpites={palpites} adicionarPalpite={adicionarPalpite} />
              <ListaPalpites
                palpites={palpites}
                jogos={jogos}
                calcularPontos={calcularPontos}
                deletarPalpite={deletarPalpite}
                editarPalpite={editarPalpite}
              />
            </>
          )}
          {abaAtiva === 'resultados' && (
            <ResultadoJogo jogos={jogos} onRegistrarResultado={registrarResultado} />
          )}
        </main>

        <aside className="sidebar">
          <Placar palpites={palpites} calcularPontos={calcularPontos} />
        </aside>
      </div>
    </div>
  )
}

export default App
