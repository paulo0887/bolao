import { useState } from "react";
import CampoPlacar from "./CampoPlacar";
import Confirmacao from "./Confirmacao";
import Confronto from "./Confronto";
import Mensagem from "./Mensagem";
import { listarParticipantes, normalizar } from "../regras";
import { useEditorPalpites } from "../useEditorPalpites";

// Todas as pessoas, um jogo só.
export default function FormPalpitesJogo({ jogo, dados, onSalvar, onPronto }) {
  const [nomeNovo, setNomeNovo] = useState("");
  const participantes = listarParticipantes(dados.palpites);
  const linhas = participantes.map((nome) => ({ id: normalizar(nome), participante: nome, jogoId: jogo.id }));
  const nova = { id: "nova pessoa", participante: "", jogoId: jogo.id };

  const editor = useEditorPalpites({
    linhas: [...linhas, nova],
    palpites: dados.palpites,
    onPronto,
    onSalvar: (lista) => onSalvar(lista.map((l) => (l.id === nova.id ? { ...l, participante: nomeNovo } : l))),
  });

  const enviar = (e) => {
    const nome = nomeNovo.trim();
    const { placarCasa, placarFora } = editor.valor(nova);
    const repetido = participantes.find((p) => normalizar(p) === normalizar(nome));
    if (nome && (repetido || (!placarCasa && !placarFora))) {
      e.preventDefault();
      editor.setErro(repetido ? `${repetido} já está na lista acima.` : `Preencha o palpite de ${nome}.`);
      return;
    }
    if (!nome && (placarCasa || placarFora)) {
      e.preventDefault();
      editor.setErro("Escreva o nome da nova pessoa.");
      return;
    }
    editor.enviar(e);
  };

  return (
    <form onSubmit={enviar} noValidate>
      <Confronto jogo={jogo} cores={dados.cores}>×</Confronto>
      <ul className="linhas-palpite">
        {linhas.map((l) => (
          <li key={l.id}>
            <span className="nome">{l.participante}</span>
            <CampoPlacar jogo={jogo} quem={l.participante} valor={editor.valor(l)} onMudar={(v) => editor.mudar(l, v)} />
          </li>
        ))}
        <li>
          <input className="campo" aria-label="Nome da nova pessoa" placeholder="Nova pessoa" value={nomeNovo} onChange={(e) => setNomeNovo(e.target.value)} />
          <CampoPlacar jogo={jogo} quem={nomeNovo || "nova pessoa"} valor={editor.valor(nova)} onMudar={(v) => editor.mudar(nova, v)} />
        </li>
      </ul>
      {editor.erro && <Mensagem tipo="error">{editor.erro}</Mensagem>}
      {editor.confirmacao ? <Confirmacao {...editor.confirmacao} /> : <button className="botao">Salvar palpites</button>}
    </form>
  );
}
