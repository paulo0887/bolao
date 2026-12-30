import { useId, useState } from "react";
import CampoPlacar from "../CampoPlacar";
import Confirmacao from "../Confirmacao";
import Confronto from "../Confronto";
import Contador from "../Contador";
import Menu from "../Menu";
import Palpites from "../Palpites";
import PlacarAoVivo from "../PlacarAoVivo";
import QuemPalpitou from "./QuemPalpitou";
import { horaDe } from "../../datas";
import { nomeDaLiga } from "../../ligas";
import { palpiteFechado } from "../../regras";
import { placarVazio } from "../../salvador";
import { descreverJogo, faltaPlacar } from "../../situacao";

const VAZIO = { placarCasa: "", placarFora: "" };
const ANDAMENTO = { salvando: "Salvando…", salvo: "Salvo", erro: "Não salvou" };

// `meu` é o palpite que o servidor tem; `rascunho`, o que ainda não chegou lá. `dono` traz as ações de quem
// criou o bolão; para os outros é null.
export default function JogoDaVez({
  jogo, dia, aoVivo, agora, dados, uid, participantes, quemPalpitou, meu, rascunho, situacao, onMudar, onRemover, dono,
}) {
  const [excluir, setExcluir] = useState(false);
  const [escrevendo, setEscrevendo] = useState(false);
  const idAviso = useId();
  const fechado = palpiteFechado(jogo, agora);
  const [jaFechado] = useState(fechado);
  const encerrado = Boolean(jogo.resultado);
  const legenda = encerrado ? "Encerrado" : descreverJogo(jogo, agora);
  const hora = horaDe(jogo);
  const seguida = dados.ligas.includes(jogo.liga);

  // Só avisa que falta um número depois que a pessoa sai dos campos.
  const parado = rascunho && !escrevendo && !rascunho.remover;
  const vazio = parado && placarVazio(rascunho);
  const incompleto = parado && !vazio && (rascunho.placarCasa === "" || rascunho.placarFora === "");
  const vale = meu && `Por enquanto vale o ${meu.placarCasa} × ${meu.placarFora}.`;

  const opcoes = dono && [
    !encerrado && (!jogo.liga || fechado) && { texto: "Lançar resultado", acao: () => dono.abrir("resultado", jogo.id) },
    encerrado && { texto: "Corrigir placar", acao: () => dono.abrir("resultado", jogo.id) },
    encerrado && (!jogo.liga || jogo.resultadoManual) && {
      texto: jogo.liga ? "Usar placar automático" : "Desfazer resultado", acao: () => dono.desfazer(jogo.id),
    },
    !jogo.liga && !fechado && { texto: "Editar partida", acao: () => dono.abrir("partida", jogo.id) },
    (!seguida || fechado) && { texto: "Excluir partida", perigo: true, acao: () => setExcluir(true) },
  ].filter(Boolean);

  return (
    <>
      <div className={opcoes?.length > 0 ? "jogo-topo com-menu" : "jogo-topo"}>
        <h2>{nomeDaLiga(jogo.liga)}</h2>
        <span>{dia}{hora && ` às ${hora}`}</span>
      </div>
      <Confronto jogo={jogo} cores={dados.cores}>
        {fechado && !encerrado && aoVivo ? <PlacarAoVivo placar={aoVivo} /> : fechado ? (
          <>
            <strong className={encerrado ? "placar" : "hora"}>
              {encerrado ? `${jogo.resultado.placarCasa} × ${jogo.resultado.placarFora}` : hora ?? "×"}
            </strong>
            {legenda && <small>{legenda}</small>}
          </>
        ) : (
          <div
            onFocus={() => setEscrevendo(true)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setEscrevendo(false); }}
          >
            <CampoPlacar
              jogo={jogo}
              valor={rascunho ?? (meu ? { placarCasa: String(meu.placarCasa), placarFora: String(meu.placarFora) } : VAZIO)}
              onMudar={onMudar}
              salvo={Boolean(meu) && !rascunho}
              incompleto={incompleto}
              descricao={incompleto || vazio ? idAviso : undefined}
            />
            {situacao ? <small className={situacao.tipo}>{ANDAMENTO[situacao.tipo]}</small> : legenda && <small>{legenda}</small>}
            <Contador jogo={jogo} />
          </div>
        )}
      </Confronto>

      {!fechado && (incompleto || (vazio && meu)) && (
        <p id={idAviso} className="aviso-palpite">
          {incompleto ? "Falta um dos placares." : "Você apagou os placares."} {vale}
          {vazio && <button type="button" className="botao-contorno" onClick={onRemover}>Remover palpite</button>}
        </p>
      )}

      {fechado ? (
        <Palpites jogo={jogo} palpites={dados.palpites} uid={uid} placar={aoVivo} estreia={!jaFechado}>
          {dono && faltaPlacar(jogo, agora) && (
            <button type="button" className="botao-contorno" onClick={() => dono.abrir("resultado", jogo.id)}>Lançar resultado</button>
          )}
        </Palpites>
      ) : <QuemPalpitou uids={quemPalpitou} participantes={participantes} uid={uid} />}

      {opcoes?.length > 0 && <Menu rotulo={`Opções de ${jogo.timeCasa} × ${jogo.timeFora}`} opcoes={opcoes} />}
      {excluir && (
        <Confirmacao
          pergunta="Excluir esta partida para todos? Os palpites dela deixam de contar."
          acao="Excluir"
          onConfirmar={() => dono.excluir(jogo.id)}
          onCancelar={() => setExcluir(false)}
        />
      )}
    </>
  );
}
