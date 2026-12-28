import { useState } from "react";
import EscolhaLigas from "./EscolhaLigas";
import Mensagem from "./Mensagem";

export default function FormLigas({ dados, buscando, onSalvar, onPronto, onCadastrar }) {
  const [marcadas, setMarcadas] = useState(dados.ligas);
  const [erro, setErro] = useState(null);

  const resumo = (liga) => {
    if (!dados.ligas.includes(liga)) return "";
    const total = dados.jogos.filter((j) => j.liga === liga && !j.resultado).length;
    if (total > 0) return `${total} jogo${total > 1 ? "s" : ""}`;
    return buscando ? "Buscando" : "Sem próximos jogos";
  };

  const enviar = async (e) => {
    e.preventDefault();
    const falha = await onSalvar(marcadas);
    setErro(falha);
    if (!falha) onPronto();
  };

  return (
    <form onSubmit={enviar}>
      <p className="ajuda">Os jogos e os resultados destas ligas aparecem sozinhos. No mata-mata, vale o placar dos 90 minutos.</p>
      <EscolhaLigas marcadas={marcadas} onMudar={setMarcadas} resumo={resumo} />
      <p className="ajuda">Se você desmarcar uma liga, os jogos que já têm palpites continuam no bolão.</p>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <div className="rodape-janela">
        <button className="botao">Salvar ligas</button>
        <button type="button" className="botao-contorno" onClick={onCadastrar}>Cadastrar outro jogo</button>
      </div>
      <p className="ajuda">Jogos fornecidos pela ESPN, sem vínculo com este site.</p>
    </form>
  );
}
