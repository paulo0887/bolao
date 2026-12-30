import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { apagarBolao, gravarJogos, gravarPalpites, sairDoBolao } from "../../online/banco";
import { chaveDe, prepararPalpites } from "../../online/conversao";
import { useBolao } from "../../online/useBolao";
import { irPara } from "../../online/useRota";
import * as regras from "../../regras";
import { definirLigas } from "../../sincronizar";
import { useAgora } from "../../useAgora";
import { useCelular } from "../../useCelular";
import { useEditorPalpites } from "../../useEditorPalpites";
import { useSincronia } from "../../useSincronia";
import Classificacao from "../Classificacao";
import Confirmacao from "../Confirmacao";
import FormLigas from "../FormLigas";
import FormPartida from "../FormPartida";
import FormResultado from "../FormResultado";
import { IconeClassificacao, IconeJogos } from "../icones";
import Janela from "../Janela";
import ListaDias from "../ListaDias";
import Mensagem from "../Mensagem";
import LinhaOnline from "./LinhaOnline";
import Turma from "./Turma";

const ABAS = [
  { id: "jogos", label: "Jogos", Icone: IconeJogos },
  { id: "classificacao", label: "Classificação", Icone: IconeClassificacao },
];
const EU = "eu";

export default function Sala({ id, conta }) {
  const agora = useAgora();
  const sala = useBolao(id, conta.uid, agora);
  const [saindo, setSaindo] = useState(false);
  const [erroAoSair, setErroAoSair] = useState(null);

  // A sala some enquanto sair ou apagar é confirmado e volta, com o erro, se não der certo.
  const deixar = (acao) => async () => {
    setSaindo(true);
    const erro = await acao(id, conta.uid);
    if (!erro) return irPara("");
    setErroAoSair(erro);
    setSaindo(false);
  };

  if (sala.estado === "pronto" && !saindo) {
    return <SalaPronta id={id} uid={conta.uid} agora={agora} sala={sala} avisoInicial={erroAoSair} onSair={deixar(sairDoBolao)} onApagar={deixar(apagarBolao)} />;
  }
  return (
    <main className="estreito">
      <a className="voltar" href="#/">Meus bolões</a>
      {sala.estado === "fora" && !saindo ? (
        <p className="ajuda" role="alert">Este bolão foi apagado ou você não participa dele. Para entrar, peça o código a quem criou.</p>
      ) : sala.estado === "apagado" && !saindo ? (
        <Apagado dono={sala.bolao.dono === conta.uid} erro={erroAoSair} onApagar={deixar(apagarBolao)} />
      ) : sala.estado === "erro" ? (
        <p className="ajuda" role="alert">Não deu para abrir o bolão. Confira a internet e recarregue a página.</p>
      ) : (
        <p className="ajuda" role="status">Um instante…</p>
      )}
    </main>
  );
}

// O bolão já não vale para ninguém, mas a limpeza parou no meio.
function Apagado({ dono, erro, onApagar }) {
  if (!dono) return <p className="ajuda" role="alert">Este bolão foi apagado por quem criou.</p>;
  return (
    <div className="turma">
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <p className="ajuda">Este bolão foi apagado e ninguém mais entra nele, mas a limpeza dos dados não terminou.</p>
      <button type="button" className="btn-sm btn-sm-danger" onClick={onApagar}>Terminar de apagar</button>
    </div>
  );
}

function SalaPronta({ id, uid, agora, sala, avisoInicial, onSair, onApagar }) {
  const { bolao, participantes, dados, ligas, meus, guardarPlacares } = sala;
  const dono = bolao.dono === uid;
  const celular = useCelular();
  const [aba, setAba] = useState("jogos");
  const [janela, setJanela] = useState(null); // { tipo: 'turma' | 'ligas' | 'partida' | 'resultado', jogoId }
  const [aviso, setAviso] = useState(avisoInicial);
  const [salvo, setSalvo] = useState(false);

  // Sempre a última versão, para a busca de jogos, que demora a responder.
  const atual = useRef(null);
  useLayoutEffect(() => {
    atual.current = { dados, ligas, bolao, dono, guardarPlacares };
  });

  const ler = useCallback(() => {
    const { dados, dono } = atual.current;
    return dono ? dados : { ...dados, ligas: [] }; // só o dono traz jogos novos
  }, []);

  // O dono grava para todos; os outros só usam os placares que buscaram.
  const gravar = useCallback(async (novos) => {
    const { dados, ligas, bolao, dono, guardarPlacares } = atual.current;
    if (dono) {
      const erro = await gravarJogos(id, bolao, ligas, novos);
      setAviso(erro);
      return erro;
    }
    const antes = new Map(dados.jogos.map((j) => [j.externo, j]));
    const mudaram = novos.jogos.filter((j) => {
      const a = j.liga && antes.get(j.externo);
      return a && (a.situacao !== j.situacao || (!a.resultado && j.resultado));
    });
    if (mudaram.length) {
      guardarPlacares(Object.fromEntries(
        mudaram.map((j) => [chaveDe(j), { situacao: j.situacao, resultado: j.resultado ?? null }])
      ));
    }
    return null;
  }, [id]);

  const { buscando, falhou, aoVivo, sincronizar } = useSincronia({ ligas: bolao.ligas, ler, gravar });

  const aplicar = (regra) => async (argumento) => {
    const { dados: novos, erro } = regra(atual.current.dados, argumento);
    return erro ?? gravar(novos);
  };

  const desfazer = async (jogoId) => {
    const erro = await aplicar(regras.desfazerResultado)(jogoId);
    if (!erro) sincronizar(true);
  };

  const abertos = dados.jogos.filter((j) => !regras.palpiteFechado(j, agora));
  const linha = (jogo) => ({ id: jogo.id, participante: EU, jogoId: jogo.id });
  const editor = useEditorPalpites({
    linhas: abertos.map(linha),
    palpites: abertos.filter((j) => meus[chaveDe(j)]).map((j) => ({ ...linha(j), ...meus[chaveDe(j)] })),
    onSalvar: async (linhas) => {
      const { gravar: lista, erro } = prepararPalpites(linhas, dados.jogos, new Date());
      return erro ?? gravarPalpites(id, uid, lista);
    },
    onPronto: () => setSalvo(true),
  });

  useEffect(() => {
    if (!salvo) return;
    const some = setTimeout(() => setSalvo(false), 6000);
    return () => clearTimeout(some);
  }, [salvo]);

  const abrir = (tipo, jogoId) => setJanela({ tipo, jogoId });
  const fechar = () => setJanela(null);
  const jogo = dados.jogos.find((j) => j.id === janela?.jogoId);
  const nomes = new Map(participantes.map((p) => [p.uid, p.nome]));
  const acoesDono = dono ? { abrir, desfazer, excluir: aplicar(regras.removerJogo) } : null;
  const tituloTurma = dono ? "Turma e opções" : "Turma";
  const abaAtiva = celular ? aba : "jogos";
  const classificacao = <Classificacao ranking={regras.montarRanking({ ...dados, participantes })} uid={uid} />;

  return (
    <>
      <div className="miolo">
        <main>
          <div className="sala-topo">
            <a className="voltar" href="#/">Meus bolões</a>
            <h2>{bolao.nome}</h2>
            <div className="sala-acoes">
              {dono && <button type="button" className="botao-contorno" onClick={() => abrir("ligas")}>Escolher ligas</button>}
              <button type="button" className="botao-contorno" onClick={() => abrir("turma")}>{tituloTurma}</button>
            </div>
          </div>

          {participantes.length === 1 && (
            <div className="cartao-codigo">
              <span>Bolão criado. Mande este código para a turma</span>
              <output>{bolao.codigo}</output>
              <button type="button" className="botao-escuro" onClick={() => abrir("turma")}>Convidar</button>
            </div>
          )}
          {aviso && <Mensagem tipo="error">{aviso}</Mensagem>}
          {falhou && !buscando && (
            <div className="alert alert-error" role="alert">
              Não deu para atualizar todos os placares agora.
              <button type="button" className="btn-sm" onClick={() => sincronizar(true)}>Tentar de novo</button>
            </div>
          )}

          {abaAtiva === "classificacao" ? classificacao : dados.jogos.length === 0 ? (
            <div className="convite">
              <h2>{buscando ? "Buscando os jogos…" : "Ainda não há jogos"}</h2>
              <p>{dono ? "Se as ligas escolhidas não tiverem próximos jogos, escolha outras." : "Os jogos aparecem quando quem criou o bolão abrir a página."}</p>
            </div>
          ) : (
            <form onSubmit={editor.enviar} noValidate>
              <ListaDias jogos={dados.jogos} agora={agora}>
                {(j) => (
                  <LinhaOnline
                    key={j.id}
                    jogo={j}
                    aoVivo={aoVivo[j.externo]}
                    agora={agora}
                    dados={dados}
                    uid={uid}
                    nomes={nomes}
                    quemPalpitou={dados.quemPalpitou[chaveDe(j)] ?? []}
                    valor={editor.valor(linha(j))}
                    onMudar={(v) => {
                      setSalvo(false);
                      editor.mudar(linha(j), v);
                    }}
                    dono={acoesDono}
                  />
                )}
              </ListaDias>
              {(editor.mudou || editor.erro || salvo) && (
                <div className="salvar">
                  {editor.erro && <Mensagem tipo="error">{editor.erro}</Mensagem>}
                  {editor.confirmacao ? <Confirmacao {...editor.confirmacao} /> : editor.mudou ? (
                    <button className="botao" disabled={editor.salvando}>{editor.salvando ? "Salvando…" : "Salvar palpites"}</button>
                  ) : salvo && <Mensagem tipo="success">Palpites salvos. A turma só vê os placares quando cada jogo começar.</Mensagem>}
                </div>
              )}
            </form>
          )}
        </main>
        {!celular && <aside>{classificacao}</aside>}
      </div>

      {celular && (
        <nav aria-label="Principal">
          {ABAS.map((a) => (
            <button key={a.id} type="button" aria-current={aba === a.id ? "page" : undefined} onClick={() => setAba(a.id)}>
              <a.Icone />{a.label}
            </button>
          ))}
        </nav>
      )}

      {janela?.tipo === "turma" && (
        <Janela key="turma" titulo={tituloTurma} onFechar={fechar}>
          <Turma id={id} bolao={bolao} participantes={participantes} uid={uid} onSair={onSair} onApagar={onApagar} />
        </Janela>
      )}
      {janela?.tipo === "ligas" && (
        <Janela key="ligas" titulo="Ligas do bolão" onFechar={fechar}>
          <FormLigas dados={dados} buscando={buscando} onSalvar={aplicar(definirLigas)} onPronto={fechar} onCadastrar={() => abrir("partida")} />
        </Janela>
      )}
      {janela?.tipo === "partida" && (
        <Janela key="partida" titulo={jogo ? "Editar partida" : "Cadastrar partida"} onFechar={fechar}>
          <FormPartida jogo={jogo} cores={dados.cores} onSalvar={aplicar(regras.salvarJogo)} onPronto={fechar} />
        </Janela>
      )}
      {janela?.tipo === "resultado" && jogo && (
        <Janela key="resultado" titulo={jogo.resultado ? "Corrigir placar" : "Lançar resultado"} onFechar={fechar}>
          <FormResultado jogo={jogo} cores={dados.cores} onSalvar={aplicar(regras.salvarResultado)} onPronto={fechar} />
        </Janela>
      )}
    </>
  );
}
