const TIPOS = { 3: ["exato", "placar exato"], 1: ["certo", "acertou o resultado"], 0: ["errou", "errou"] };

// Um cartãozinho por jogo encerrado, do mais antigo para o mais recente.
export default function Forma({ pontos }) {
  if (pontos.length === 0) return null;
  return (
    <span className="forma" role="img" aria-label={`Últimos jogos: ${pontos.map((p) => TIPOS[p][1]).join(", ")}`}>
      {pontos.map((p, i) => <i key={i} className={TIPOS[p][0]} />)}
    </span>
  );
}
