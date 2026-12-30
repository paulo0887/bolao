// As regras, para quem joga. `online`: os palpites se salvam sozinhos e ficam escondidos até o jogo começar.
export default function ComoFunciona({ online }) {
  return (
    <div className="regras">
      <section>
        <h3>Pontos</h3>
        <LegendaPontos />
        <p>No mata-mata, vale o placar dos 90 minutos, com os acréscimos e sem a prorrogação.</p>
      </section>
      {online && (
        <section>
          <h3>Palpites</h3>
          <p>Escreva os dois placares e pronto: o palpite se salva sozinho. Depois do primeiro número, o cursor já passa para o campo seguinte.</p>
          <p>Dá para mudar até o jogo começar. Só então a turma vê o placar que cada um deu.</p>
        </section>
      )}
      <section>
        <h3>Empate na classificação</h3>
        <p>Com os mesmos pontos, fica na frente quem acertou mais placares exatos. Se ainda empatar, os dois dividem a posição.</p>
      </section>
    </div>
  );
}

export function LegendaPontos() {
  return (
    <ul className="legenda">
      <li><span className="forma"><i className="exato" /></span>Placar exato, 3 pontos</li>
      <li><span className="forma"><i className="certo" /></span>Vencedor ou empate, 1 ponto</li>
      <li><span className="forma"><i className="errou" /></span>Errou, 0 ponto</li>
    </ul>
  );
}
