import { useEffect, useState } from "react";
import { esquecerBolao, observarMeusBoloes } from "../../online/banco";
import { useBolao } from "../../online/useBolao";
import { faltandoPalpite } from "../../online/conversao";
import { montarRanking } from "../../regras";
import { coresDaTurma } from "../../turma";
import { useAgora } from "../../useAgora";
import { CoresTurma } from "../../useCorDaPessoa";
import { useTitulo } from "../../useTitulo";
import Disco from "../Disco";

function resumir({ dados, participantes, meus }, uid, agora) {
  const eu = montarRanking({ ...dados, participantes }).find((p) => p.chave === uid);
  const faltam = faltandoPalpite(dados.jogos, meus, agora).length;
  return {
    posicao: eu?.pontos > 0 ? `${eu.posicao}º` : "–",
    pessoas: participantes.length === 1 ? "só você" : `de ${participantes.length} pessoas`,
    faltam,
  };
}

function CartaoBolao({ id, nome, conta, agora }) {
  const bolao = useBolao(id, conta.uid, agora);

  if (bolao.estado === "fora") {
    return (
      <li className="bolao">
        <strong>{nome}</strong>
        <button type="button" className="botao-contorno" onClick={() => esquecerBolao(conta.uid, id)}>Tirar da lista</button>
        <small>Este bolão foi apagado ou você não participa mais dele.</small>
      </li>
    );
  }
  if (bolao.estado === "apagado") {
    const dono = bolao.bolao.dono === conta.uid;
    return (
      <li className="bolao">
        <strong>{nome}</strong>
        {dono ? (
          <a className="botao-contorno" href={`#/bolao/${id}`}>Terminar de apagar</a>
        ) : (
          <button type="button" className="botao-contorno" onClick={() => esquecerBolao(conta.uid, id)}>Tirar da lista</button>
        )}
        <small>Este bolão foi apagado.</small>
      </li>
    );
  }
  const r = bolao.estado === "pronto" ? resumir(bolao, conta.uid, agora) : null;
  return (
    <li>
      <a className="bolao" href={`#/bolao/${id}`}>
        <CoresTurma value={coresDaTurma((bolao.participantes ?? []).map((p) => p.uid))}>
          <Disco chave={conta.uid}>{r?.posicao}</Disco>
        </CoresTurma>
        <strong>{bolao.bolao?.nome ?? nome}</strong>
        {r?.faltam > 0 ? (
          <small className="aviso">{r.faltam === 1 ? "Falta 1 palpite" : `Faltam ${r.faltam} palpites`} para as próximas 24 horas</small>
        ) : (
          <small>{r ? "Palpites em dia" : bolao.estado === "erro" ? "Sem conexão" : "Abrindo…"}</small>
        )}
        <small>{r?.pessoas}</small>
      </a>
    </li>
  );
}

export default function MeusBoloes({ conta }) {
  const [boloes, setBoloes] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const agora = useAgora();
  useTitulo("Meus bolões");

  useEffect(() => observarMeusBoloes(conta.uid, setBoloes, () => setFalhou(true)), [conta.uid]);

  return (
    <main className="estreito">
      <h1>Meus bolões</h1>
      <div className="rodape-janela">
        <a className="botao" href="#/criar">Criar bolão</a>
        <a className="botao-contorno" href="#/entrar">Entrar com código</a>
      </div>
      {falhou && <p className="ajuda" role="alert">Não deu para abrir seus bolões. Confira a internet e recarregue a página.</p>}
      {!falhou && !boloes && <p className="ajuda" role="status">Abrindo…</p>}
      {boloes?.length === 0 && (
        <p className="ajuda">Você ainda não está em nenhum bolão. Crie o seu e mande o código para a turma, ou entre com o código que recebeu.</p>
      )}
      <ul>
        {boloes?.map((b) => <CartaoBolao key={b.id} {...b} conta={conta} agora={agora} />)}
      </ul>
    </main>
  );
}
