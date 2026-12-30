import { useState } from "react";
import CampoPlacar from "./CampoPlacar";
import Confirmacao from "./Confirmacao";
import Confronto from "./Confronto";
import Disco from "./Disco";
import FiltroLigas from "./FiltroLigas";
import GruposDeJogos from "./GruposDeJogos";
import Mensagem from "./Mensagem";
import { horaDe } from "../datas";
import { listarParticipantes, normalizar, palpiteFechado } from "../regras";
import { useEditorPalpites } from "../useEditorPalpites";
import { useJogosVisiveis } from "../useJogosVisiveis";

const NOVA = "";

// Uma pessoa só, todos os jogos abertos. O que foi preenchido é salvo mesmo se o filtro o esconder.
function FormPessoa({ pessoa, visiveis, abertos, dados, onSalvar, onPronto }) {
  const [nomeNovo, setNomeNovo] = useState("");
  const nova = pessoa === NOVA;
  const nome = nova ? nomeNovo : pessoa;
  const linha = (jogo) => ({ id: jogo.id, participante: pessoa, jogoId: jogo.id });

  const editor = useEditorPalpites({
    linhas: abertos.map(linha),
    palpites: dados.palpites,
    onSalvar: (lista) => onSalvar(lista.map((l) => ({ ...l, participante: nome }))),
    onPronto: () => onPronto(nome.trim()),
  });

  const enviar = (e) => {
    const repetido = nova && listarParticipantes(dados.palpites).find((p) => normalizar(p) === normalizar(nomeNovo));
    if (nova && (repetido || !nomeNovo.trim())) {
      e.preventDefault();
      editor.setErro(repetido ? `${repetido} já participa. Escolha esse nome na lista acima.` : "Escreva o nome da pessoa.");
      return;
    }
    editor.enviar(e);
  };

  return (
    <form onSubmit={enviar} noValidate>
      {nova && (
        <label className="rotulo">
          Nome
          <input className="campo" value={nomeNovo} onChange={(e) => setNomeNovo(e.target.value)} placeholder="Ex.: Ana" />
        </label>
      )}
      <div>
        <GruposDeJogos grupos={visiveis.grupos}>
          {(jogo) => (
            <li key={jogo.id} className="jogo jogo-palpitar">
              <Confronto jogo={jogo} cores={dados.cores}>
                <CampoPlacar jogo={jogo} quem={nome} valor={editor.valor(linha(jogo))} onMudar={(v) => editor.mudar(linha(jogo), v)} />
                <small>{jogo.situacao === "adiado" ? "Adiado" : horaDe(jogo) ?? (jogo.semHora && "Hora a definir")}</small>
              </Confronto>
            </li>
          )}
        </GruposDeJogos>
        {visiveis.verFuturos && (
          <button type="button" className="botao-contorno" onClick={visiveis.verFuturos}>Ver mais dias à frente</button>
        )}
      </div>
      <div className="salvar">
        {editor.erro && <Mensagem tipo="error">{editor.erro}</Mensagem>}
        {editor.confirmacao ? <Confirmacao {...editor.confirmacao} /> : <button className="botao">Salvar palpites</button>}
      </div>
    </form>
  );
}

export default function PaginaPalpitar({ dados, agora, onSalvar, onEscolherLigas }) {
  const participantes = listarParticipantes(dados.palpites);
  const [escolhida, setEscolhida] = useState(participantes[0] ?? NOVA);
  const [salvo, setSalvo] = useState(null);
  const pessoa = participantes.find((p) => normalizar(p) === normalizar(escolhida)) ?? NOVA;
  const abertos = dados.jogos.filter((j) => !palpiteFechado(j, agora));
  const visiveis = useJogosVisiveis(abertos, agora);

  if (abertos.length === 0) {
    return (
      <div className="convite">
        <h2>Nenhum jogo aberto para palpites</h2>
        <p>Escolha uma liga para trazer os próximos jogos. Nas ligas, os palpites fecham quando a partida começa.</p>
        <button type="button" className="botao" onClick={onEscolherLigas}>Escolher ligas</button>
      </div>
    );
  }

  const escolher = (nome) => {
    setEscolhida(nome);
    setSalvo(null);
  };

  return (
    <div className="palpitar">
      <h2>Quem está palpitando?</h2>
      <div className="pessoas" role="group" aria-label="Participante">
        {participantes.map((nome) => (
          <button key={nome} type="button" aria-pressed={pessoa === nome} onClick={() => escolher(nome)}><Disco chave={normalizar(nome)} />{nome}</button>
        ))}
        <button type="button" aria-pressed={pessoa === NOVA} onClick={() => escolher(NOVA)}>Nova pessoa</button>
      </div>
      {salvo && <Mensagem tipo="success">Palpites de {salvo} salvos.</Mensagem>}
      <FiltroLigas jogos={abertos} valor={visiveis.liga} onMudar={visiveis.setLiga} />
      <FormPessoa
        key={pessoa}
        pessoa={pessoa}
        abertos={abertos}
        visiveis={visiveis}
        dados={dados}
        onSalvar={(lista) => {
          setSalvo(null);
          return onSalvar(lista);
        }}
        onPronto={(nome) => {
          setEscolhida(nome);
          setSalvo(nome);
        }}
      />
    </div>
  );
}
