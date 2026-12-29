import { useState } from "react";
import { entrarComGoogle } from "../../online/firebase";
import Mensagem from "../Mensagem";

export default function TelaLogin({ convidado }) {
  const [erro, setErro] = useState(null);

  const entrar = async () => {
    setErro(null);
    setErro(await entrarComGoogle());
  };

  return (
    <main className="estreito capa">
      <h2>{convidado ? "Você foi convidado para um bolão" : "Monte o bolão, mande o código e chame a turma"}</h2>
      <p>
        {convidado
          ? "Entre com a sua conta Google para ver o convite e dar os seus palpites."
          : "Escolha as ligas, dê seus palpites e acompanhe a classificação de cada bolão. Os resultados entram sozinhos."}
      </p>
      <button type="button" className="google" onClick={entrar}>Entrar com Google</button>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <p className="ajuda">A turma vê só o nome que você escolher em cada bolão, nunca o seu e-mail.</p>
    </main>
  );
}
