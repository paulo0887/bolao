import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { apagarBolao, gravarJogos, sairDoBolao } from "../../online/banco";
import { chaveDe, faltandoPalpite, ligaDe } from "../../online/conversao";
import { useBolao } from "../../online/useBolao";
import { irPara, linkDoBolao } from "../../online/useRota";
import { useSalvador } from "../../online/useSalvador";
import * as regras from "../../regras";
import { descreverPerdido, placarVazio } from "../../salvador";
import { definirLigas } from "../../sincronizar";
import { useAgora } from "../../useAgora";
import { useJogoDaVez } from "../../useJogoDaVez";
import { useCelular } from "../../useCelular";
import { useSincronia } from "../../useSincronia";
import { coresDaTurma } from "../../turma";
import { CoresTurma } from "../../useCorDaPessoa";
import { useTitulo } from "../../useTitulo";
import { proximoSemPalpite } from "../../vez";
import Classificacao from "../Classificacao";
import ComoFunciona from "../ComoFunciona";
import FormLigas from "../FormLigas";
import FormPartida from "../FormPartida";
import FormResultado from "../FormResultado";
import { IconeClassificacao, IconeJogos, IconeSeta } from "../icones";
import Janela from "../Janela";
import Mensagem from "../Mensagem";
import Menu from "../Menu";
import AvisosDePalpites from "./AvisosDePalpites";
import FitaJogos from "./FitaJogos";
import JogoDaVez from "./JogoDaVez";
import Palco from "./Palco";
import Turma from "./Turma";

const ABAS = [
  { id: "jogos", label: "Jogos", Icone: IconeJogos },
  { id: "classificacao", label: "Classificação", Icone: IconeClassificacao },
];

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
  const [janela, setJanela] = useState(null); // { tipo: 'turma' | 'ligas' | 'regras' | 'partida' | 'resultado', jogoId }
  const [aviso, setAviso] = useState(avisoInicial);
  const { rascunhos, situacoes, salvador } = useSalvador(id, uid);
  useTitulo(bolao.nome);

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

  const faltam = faltandoPalpite(dados.jogos, meus, agora);
  const temAberto = dados.jogos.some((j) => !regras.palpiteFechado(j, agora));

  const mudar = (j, placar) => {
    const chave = chaveDe(j);
    if (placarVazio(placar) && !meus[chave]) salvador.descartar(chave);
    else salvador.mudar(chave, { liga: ligaDe(j), nome: `${j.timeCasa} × ${j.timeFora}`, ...placar });
  };

  // Rascunhos de jogos que já fecharam: conta o que se perdeu e joga fora o que não faz diferença.
  const porChave = new Map(dados.jogos.map((j) => [chaveDe(j), j]));
  const fechados = Object.entries(rascunhos)
    .filter(([chave]) => {
      const j = porChave.get(chave);
      return situacoes[chave]?.tipo !== "salvando" && (!j || regras.palpiteFechado(j, agora));
    })
    .map(([chave, rascunho]) => {
      const j = porChave.get(chave);
      const valendo = j ? dados.palpites.find((p) => p.jogoId === j.id && p.uid === uid) : meus[chave];
      return { chave, texto: descreverPerdido(rascunho, valendo, situacoes[chave]?.tipo === "erro") };
    });
  const perdidos = fechados.filter((f) => f.texto);
  const falhas = Object.entries(situacoes)
    .filter(([chave, s]) => s.tipo === "erro" && rascunhos[chave] && !fechados.some((f) => f.chave === chave))
    .map(([chave, s]) => ({ nome: rascunhos[chave].nome, erro: s.erro }));
  const salvos = Object.keys(situacoes).filter((c) => situacoes[c].tipo === "salvo" && porChave.has(c)).map((c) => porChave.get(c));

  const semEfeito = fechados.filter((f) => !f.texto).map((f) => f.chave).join();
  useEffect(() => {
    if (semEfeito) semEfeito.split(",").forEach(salvador.descartar);
  }, [semEfeito, salvador]);

  const vez = useJogoDaVez(dados.jogos, faltam, agora);
  // Em amarelo na fita: os que faltam e os que ficaram só com um dos placares.
  const faltando = new Set([
    ...faltam.map(chaveDe),
    ...Object.entries(rascunhos).filter(([, r]) => !placarVazio(r) && (r.placarCasa === "" || r.placarFora === "")).map(([chave]) => chave),
  ]);
  const semPalpite = proximoSemPalpite(vez.fila, faltam, vez.jogo);
  const chaveVez = vez.jogo && chaveDe(vez.jogo);

  const passar = (jogo) => {
    vez.ir(jogo);
    window.scrollTo(0, 0);
  };

  // O teclado do celular só abre se o foco mudar durante o toque; por isso o flushSync.
  const irParaJogo = (j) => {
    flushSync(() => {
      setAba("jogos");
      passar(j);
    });
    const campos = document.getElementById(`jogo-${chaveDe(j)}`)?.querySelectorAll(".gol") ?? [];
    [...campos].find((c) => c.value === "")?.focus({ preventScroll: true });
  };

  const abrir = (tipo, jogoId) => setJanela({ tipo, jogoId });
  const fechar = () => setJanela(null);
  const jogo = dados.jogos.find((j) => j.id === janela?.jogoId);
  const acoesDono = dono ? { abrir, desfazer, excluir: aplicar(regras.removerJogo) } : null;
  const tituloTurma = dono ? "Turma e opções" : "Turma";
  const abaAtiva = celular ? aba : "jogos";
  const verJogos = abaAtiva === "jogos" && dados.jogos.length > 0;
  const classificacao = <Classificacao ranking={regras.montarRanking({ ...dados, participantes })} uid={uid} />;

  const acoes = [
    { texto: tituloTurma, acao: () => abrir("turma") },
    dono && { texto: "Escolher ligas", acao: () => abrir("ligas") },
    { texto: "Como funciona", acao: () => abrir("regras") },
  ].filter(Boolean);
  const avisarDono = !dono && (
    <a
      className="botao-contorno"
      href={`https://wa.me/?text=${encodeURIComponent(`Abra o bolão “${bolao.nome}” para trazer os próximos jogos: ${linkDoBolao(id)}`)}`}
      target="_blank"
      rel="noreferrer"
    >
      Avisar quem criou
    </a>
  );

  return (
    <CoresTurma value={coresDaTurma(participantes.map((p) => p.uid))}>
      <div className="topo">
        <div className="sala-topo">
          <a className="voltar" href="#/">Meus bolões</a>
          <h1>{bolao.nome}</h1>
          {celular ? <Menu rotulo="Opções do bolão" opcoes={acoes} /> : (
            <div className="sala-acoes">
              {acoes.map((a) => <button key={a.texto} type="button" className="botao-contorno" onClick={a.acao}>{a.texto}</button>)}
            </div>
          )}
        </div>
        {temAberto && !verJogos && (
          <div className="faltam">
            <p>
              <strong>{faltam.length === 0 ? "Palpites em dia" : faltam.length === 1 ? "Falta 1 palpite" : `Faltam ${faltam.length} palpites`}</strong>{" "}
              para as próximas 24 horas
            </p>
            {faltam.length > 0 && <button type="button" className="botao" onClick={() => irParaJogo(faltam[0])}>Palpitar</button>}
          </div>
        )}
      </div>

      <div className={verJogos ? "miolo miolo-jogos" : "miolo"}>
        {verJogos && (
          <FitaJogos vez={{ ...vez, ir: passar }} jogos={dados.jogos} cores={dados.cores} aoVivo={aoVivo} meus={meus} faltando={faltando} agora={agora} />
        )}
        <main>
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
              {dono ? <button type="button" className="botao-contorno" onClick={() => abrir("ligas")}>Escolher ligas</button> : avisarDono}
            </div>
          ) : (
            <>
              {temAberto && Object.keys(meus).length === 0 && (
                <p className="primeira-vez">
                  Placar exato vale 3 pontos; só o vencedor ou o empate, 1.{" "}
                  <button type="button" onClick={() => abrir("regras")}>Como funciona</button>
                </p>
              )}
              {!temAberto && !buscando && (
                <div className="recado">
                  <p>{dono ? "Nenhum jogo aberto para palpites. Escolha outras ligas para trazer mais." : "Nenhum jogo aberto. Os próximos chegam quando quem criou o bolão abrir a página."}</p>
                  {dono ? <button type="button" className="botao-contorno" onClick={() => abrir("ligas")}>Escolher ligas</button> : avisarDono}
                </div>
              )}
              <Palco
                chave={chaveVez}
                sentido={vez.sentido}
                arrastar={celular}
                onPassar={(sentido) => passar(sentido > 0 ? vez.seguinte : vez.anterior)}
              >
                <JogoDaVez
                  jogo={vez.jogo}
                  dia={vez.dia.titulo}
                  aoVivo={aoVivo[vez.jogo.externo]}
                  agora={agora}
                  dados={dados}
                  uid={uid}
                  participantes={participantes}
                  quemPalpitou={dados.quemPalpitou[chaveVez] ?? []}
                  meu={meus[chaveVez]}
                  rascunho={rascunhos[chaveVez]}
                  situacao={situacoes[chaveVez]}
                  onMudar={(placar) => mudar(vez.jogo, placar)}
                  onRemover={() => salvador.remover(chaveVez, rascunhos[chaveVez])}
                  dono={acoesDono}
                />
              </Palco>
              <div className="passar">
                <button type="button" className="passo passo-volta" aria-label="Jogo anterior" aria-disabled={!vez.anterior} onClick={() => passar(vez.anterior)}><IconeSeta /></button>
                {semPalpite ? (
                  <button type="button" className="botao" onClick={() => irParaJogo(semPalpite)}>
                    Próximo sem palpite
                    <small>{faltam.length === 1 ? "Falta 1" : `Faltam ${faltam.length}`} nas próximas 24 h</small>
                  </button>
                ) : temAberto && <span>{faltam.length === 0 ? "Palpites em dia" : "Só falta este palpite"}</span>}
                <button type="button" className="passo" aria-label="Próximo jogo" aria-disabled={!vez.seguinte} onClick={() => passar(vez.seguinte)}><IconeSeta /></button>
              </div>
              <p className="so-leitor" role="status">{vez.jogo.timeCasa} × {vez.jogo.timeFora}</p>
            </>
          )}
          <p className="so-leitor" role="status">
            {salvos.length > 0 && `Salvo: ${salvos.map((j) => `${j.timeCasa} × ${j.timeFora}`).join(", ")}`}
          </p>
          <AvisosDePalpites perdidos={perdidos} falhas={falhas} onEntendi={salvador.descartar} onTentar={salvador.retomar} />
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
      {janela?.tipo === "regras" && (
        <Janela key="regras" titulo="Como funciona" onFechar={fechar}><ComoFunciona online /></Janela>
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
    </CoresTurma>
  );
}
