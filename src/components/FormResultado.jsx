import { useState } from "react";
import CampoPlacar from "./CampoPlacar";
import Confronto from "./Confronto";
import Mensagem from "./Mensagem";

export default function FormResultado({ jogo, cores, onSalvar, onPronto }) {
  const [valor, setValor] = useState({
    placarCasa: String(jogo.resultado?.placarCasa ?? ""),
    placarFora: String(jogo.resultado?.placarFora ?? ""),
  });
  const [erro, setErro] = useState(null);

  const enviar = async (e) => {
    e.preventDefault();
    const falha = await onSalvar({ jogoId: jogo.id, ...valor });
    setErro(falha);
    if (!falha) onPronto();
  };

  return (
    <form onSubmit={enviar} noValidate>
      <Confronto jogo={{ ...jogo, resultado: null }} cores={cores}>
        <CampoPlacar jogo={jogo} valor={valor} onMudar={setValor} />
      </Confronto>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <button className="botao">Salvar resultado</button>
    </form>
  );
}
