import { useState } from "react";
import CampoPlacar from "./CampoPlacar";
import Confirmacao from "./Confirmacao";
import Confronto from "./Confronto";
import Mensagem from "./Mensagem";
import { agruparPorDia, horaDe } from "../datas";
import { listarParticipantes, normalizar } from "../regras";
import { useEditorPalpites } from "../useEditorPalpites";

const NOVA = "";

// Uma pessoa só, todos os jogos abertos.
function FormPessoa({ pessoa, abertos, dados, onSalvar, onPronto }) {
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
      {agruparPorDia(abertos).map((g) => (
        <section key={g.dia} className="grupo">
          <div className="grupo-topo"><h3>{g.titulo}</h3><span>{g.detalhe}</span></div>
          <ul className="jogos">
            {g.jogos.map((jogo) => (
              <li key={jogo.id} className="jogo jogo-palpitar">
                <Confronto jogo={jogo} cores={dados.cores}>
                  <CampoPlacar jogo={jogo} quem={nome} valor={editor.valor(linha(jogo))} onMudar={(v) => editor.mudar(linha(jogo), v)} />
                  {horaDe(jogo.data) && <small>{horaDe(jogo.data)}</small>}
                </Confronto>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {editor.erro && <Mensagem tipo="error">{editor.erro}</Mensagem>}
      {editor.confirmacao ? <Confirmacao {...editor.confirmacao} /> : <button className="botao">Salvar palpites</button>}
    </form>
  );
}

export default function PaginaPalpitar({ dados, onSalvar, onNovaPartida }) {
  const participantes = listarParticipantes(dados.palpites);
  const [escolhida, setEscolhida] = useState(participantes[0] ?? NOVA);
  const [salvo, setSalvo] = useState(null);
  const pessoa = participantes.find((p) => normalizar(p) === normalizar(escolhida)) ?? NOVA;
  const abertos = dados.jogos.filter((j) => !j.resultado);

  if (abertos.length === 0) {
    return (
      <div className="convite">
        <h2>Nenhum jogo aberto para palpites</h2>
        <p>Os palpites fecham quando o resultado é lançado. Cadastre a próxima partida para continuar.</p>
        <button type="button" className="botao" onClick={onNovaPartida}>Cadastrar partida</button>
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
          <button key={nome} type="button" aria-pressed={pessoa === nome} onClick={() => escolher(nome)}>{nome}</button>
        ))}
        <button type="button" aria-pressed={pessoa === NOVA} onClick={() => escolher(NOVA)}>Nova pessoa</button>
      </div>
      {salvo && <Mensagem tipo="success">Palpites de {salvo} salvos.</Mensagem>}
      <FormPessoa
        key={pessoa}
        pessoa={pessoa}
        abertos={abertos}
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
