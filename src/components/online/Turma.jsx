import { useState } from "react";
import { trocarCodigo } from "../../online/banco";
import { linkDoConvite } from "../../online/useRota";
import Confirmacao from "../Confirmacao";
import Disco from "../Disco";
import Mensagem from "../Mensagem";
import FormApagar from "./FormApagar";

// Convite e participantes.
export default function Turma({ id, bolao, participantes, uid, onSair, onApagar }) {
  const [aviso, setAviso] = useState(null); // { tipo, texto }
  const [confirmar, setConfirmar] = useState(null); // { pergunta, acao, fazer }
  const dono = bolao.dono === uid;
  const nomeDono = participantes.find((p) => p.uid === bolao.dono)?.nome ?? "Dono";
  const convite = `Entre no bolão “${bolao.nome}”: ${linkDoConvite(bolao.codigo)} (código ${bolao.codigo})`;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(convite);
      setAviso({ tipo: "success", texto: "Convite copiado." });
    } catch {
      setAviso({ tipo: "error", texto: "O navegador não deixou copiar. Selecione o código e copie à mão." });
    }
  };

  const executar = async () => {
    const { fazer, sucesso } = confirmar;
    setConfirmar(null);
    const erro = await fazer();
    if (erro) setAviso({ tipo: "error", texto: erro });
    else if (sucesso) setAviso({ tipo: "success", texto: sucesso });
  };

  const remover = (p) => setConfirmar({
    pergunta: `Remover ${p.nome}? Os pontos saem da classificação e o código do bolão muda.`,
    acao: "Remover",
    fazer: () => trocarCodigo(id, bolao, nomeDono, p.uid),
    sucesso: `${p.nome} saiu do bolão. O código antigo não vale mais.`,
  });

  const novoCodigo = () => setConfirmar({
    pergunta: "Trocar o código? O antigo deixa de valer para quem ainda não entrou.",
    acao: "Trocar",
    fazer: () => trocarCodigo(id, bolao, nomeDono),
    sucesso: "Código trocado.",
  });

  const sair = () => setConfirmar({
    pergunta: "Sair deste bolão? Seus pontos saem da classificação.",
    acao: "Sair",
    fazer: onSair,
  });

  return (
    <div className="turma">
      <div className="cartao-codigo">
        <span>Código do bolão</span>
        <output>{bolao.codigo}</output>
      </div>
      <div className="rodape-janela">
        <a className="botao-contorno" href={`https://wa.me/?text=${encodeURIComponent(convite)}`} target="_blank" rel="noreferrer">Enviar pelo WhatsApp</a>
        <button type="button" className="botao-contorno" onClick={copiar}>Copiar convite</button>
        {dono && <button type="button" className="botao-contorno" onClick={novoCodigo}>Trocar código</button>}
      </div>
      {aviso && <Mensagem tipo={aviso.tipo}>{aviso.texto}</Mensagem>}
      {confirmar && (
        <Confirmacao pergunta={confirmar.pergunta} acao={confirmar.acao} onConfirmar={executar} onCancelar={() => setConfirmar(null)} />
      )}
      <h3>{participantes.length === 1 ? "Só você por enquanto" : `${participantes.length} pessoas`}</h3>
      <ul className="linhas-palpite linhas-turma">
        {participantes.map((p) => (
          <li key={p.uid}>
            <Disco chave={p.uid}>{p.nome.trim()[0]?.toUpperCase()}</Disco>
            <span className="nome">{p.nome}{p.uid === uid && " (você)"}</span>
            {p.uid === bolao.dono && <small>Criou o bolão</small>}
            {dono && p.uid !== uid && <button type="button" className="botao-contorno" onClick={() => remover(p)}>Remover</button>}
          </li>
        ))}
      </ul>
      {dono ? (
        <FormApagar nome={bolao.nome} onApagar={onApagar} />
      ) : (
        <button type="button" className="btn-sm btn-sm-danger" onClick={sair}>Sair do bolão</button>
      )}
    </div>
  );
}
