import { useState } from "react";
import { entrarComGoogle } from "../../online/firebase";
import { useTitulo } from "../../useTitulo";
import Confronto from "../Confronto";
import Mensagem from "../Mensagem";
import Palpites from "../Palpites";

const EXEMPLO = { id: 1, timeCasa: "Flamengo", timeFora: "Palmeiras", resultado: { placarCasa: 2, placarFora: 1 } };
const PALPITES = [["Ana", 2, 1], ["Zé", 1, 0], ["Bia", 0, 2]].map(([participante, placarCasa, placarFora]) => ({
  id: participante, jogoId: EXEMPLO.id, participante, placarCasa, placarFora,
}));

export default function TelaLogin({ convidado }) {
  const [erro, setErro] = useState(null);
  useTitulo(convidado ? "Convite" : "");

  const entrar = async () => {
    setErro(null);
    setErro(await entrarComGoogle());
  };

  return (
    <main className="estreito capa">
      <h1>{convidado ? "Você foi convidado para um bolão" : "Monte o bolão, mande o código e chame a turma"}</h1>
      <p>
        {convidado
          ? "Entre com a sua conta Google para ver o convite e dar os seus palpites."
          : "Escolha as ligas, dê seus palpites e acompanhe a classificação de cada bolão. Os resultados entram sozinhos."}
      </p>
      <button type="button" className="google" onClick={entrar}>Entrar com Google</button>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <p className="ajuda">A turma vê só o nome que você escolher em cada bolão, nunca o seu e-mail.</p>
      <figure className="exemplo">
        <figcaption>Exemplo: placar exato vale 3 pontos; só o vencedor, 1</figcaption>
        <div className="jogo">
          <Confronto jogo={EXEMPLO} cores={{}}>
            <strong className="placar">2 × 1</strong>
            <small>Encerrado</small>
          </Confronto>
          <Palpites jogo={EXEMPLO} palpites={PALPITES} />
        </div>
      </figure>
    </main>
  );
}
