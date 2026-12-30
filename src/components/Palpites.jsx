import { useState } from "react";
import { calcularPontos, normalizar } from "../regras";
import { nomeCurto } from "../times";
import { ladoDoPlacar } from "../turma";
import { useCelular } from "../useCelular";
import Disco from "./Disco";
import { IconeCerto } from "./icones";

// A mesa do jogo: cada pessoa é um botão no lado em que apostou, e acende o lado que está acertando.
// `placar` é o do momento, com o jogo rolando. `estreia`: o jogo começou com a página aberta e os botões entram em campo.
export default function Palpites({ jogo, palpites, uid, placar, estreia, children }) {
  const [todos, setTodos] = useState(false);
  const limite = useCelular() ? 12 : 24;
  const ehMeu = (p) => Boolean(uid) && p.uid === uid;
  const doJogo = palpites
    .filter((p) => p.jogoId === jogo.id)
    .map((p) => ({ ...p, pontos: calcularPontos(jogo, p) }))
    .sort((a, b) => ehMeu(b) - ehMeu(a) || b.pontos - a.pontos || a.participante.localeCompare(b.participante, "pt-BR"));
  const sobram = doJogo.length - limite;
  const visiveis = todos ? doJogo : doJogo.slice(0, limite);

  const atual = jogo.resultado ?? placar;
  const aceso = atual ? ladoDoPlacar(atual) : null;
  const lados = [
    { lado: 1, nome: nomeCurto(jogo.timeCasa) },
    { lado: 0, nome: "Empate" },
    { lado: -1, nome: nomeCurto(jogo.timeFora) },
  ].map((l) => ({
    ...l,
    apostas: visiveis.filter((p) => ladoDoPlacar(p) === l.lado),
    ninguem: !doJogo.some((p) => ladoDoPlacar(p) === l.lado),
  }));
  // Lado com mais gente ganha mais largura, para a mesa não ficar comprida.
  const colunas = lados.map((l) => `minmax(var(--lado-minimo), ${Math.min(Math.max(l.apostas.length, 1), 3)}fr)`).join(" ");

  return (
    <div className="palpites">
      {doJogo.length > 0 && (
        <div
          className={estreia ? "mesa mesa-estreia" : "mesa"}
          style={{ gridTemplateColumns: colunas }}
          role="group"
          aria-label={`Palpites para ${jogo.timeCasa} × ${jogo.timeFora}`}
        >
          {lados.map(({ lado, nome, apostas, ninguem }) => (
            <div key={lado} className={lado === aceso ? "lado aceso" : "lado"}>
              <p className="lado-nome">
                {lado === aceso && <IconeCerto />}
                <span>{nome}</span>
                {lado === aceso && <span className="so-leitor">{jogo.resultado ? " (acertou)" : " (acertando agora)"}</span>}
              </p>
              {ninguem && <p className="lado-vazio">Ninguém</p>}
              <ul>
                {apostas.map((p) => (
                  <li key={p.id} className={ehMeu(p) ? "aposta meu" : "aposta"}>
                    <Disco chave={p.uid ?? normalizar(p.participante)}>{`${p.placarCasa}×${p.placarFora}`}</Disco>
                    <span className="aposta-nome">{ehMeu(p) ? "Você" : p.participante}</span>
                    {p.pontos > 0 && <b>+{p.pontos}</b>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
      {sobram > 0 && (
        <button type="button" className="botao-contorno" aria-expanded={todos} onClick={() => setTodos(!todos)}>
          {todos ? "Mostrar menos" : `Ver mais ${sobram}`}
        </button>
      )}
      {children}
    </div>
  );
}
