import { useState } from "react";
import { normalizar } from "../../regras";
import Mensagem from "../Mensagem";

// Não tem volta: por isso pede o nome do bolão em vez de um simples "tem certeza?".
export default function FormApagar({ nome, onApagar }) {
  const [aberto, setAberto] = useState(false);
  const [texto, setTexto] = useState("");
  const [erro, setErro] = useState(null);

  if (!aberto) {
    return (
      <section className="apagar">
        <h3>Apagar o bolão</h3>
        <p>Jogos, palpites e classificação somem para todos.</p>
        <button type="button" className="btn-sm btn-sm-danger" onClick={() => setAberto(true)}>Apagar bolão</button>
      </section>
    );
  }

  const enviar = (e) => {
    e.preventDefault();
    if (normalizar(texto) !== normalizar(nome)) return setErro(`Para apagar, escreva o nome do bolão: ${nome}`);
    onApagar();
  };

  return (
    <form className="apagar" onSubmit={enviar} noValidate>
      <p>Apagar <strong>{nome}</strong> para todos? Jogos, palpites e classificação somem, e não dá para desfazer.</p>
      <label className="rotulo">
        Escreva o nome do bolão para confirmar
        <input className="campo" autoComplete="off" autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <div className="acoes">
        <button className="btn-sm btn-sm-danger">Apagar para todos</button>
        <button type="button" className="btn-sm" onClick={() => setAberto(false)}>Cancelar</button>
      </div>
    </form>
  );
}
