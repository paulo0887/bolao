import { useId } from "react";
import { camisaDoTime } from "../times";

const CORPO = "M9 3 2 7l3 7 3-1v16h16V13l3 1 3-7-7-4c-1 3-3 4-7 4S10 6 9 3z";

function Faixa({ faixa: [direcao, cor, posicoes, largura] }) {
  if (direcao === "d") return <path fill={cor} d="M4 2 30 26v6L2 6z" />;
  return posicoes.map((p) =>
    direcao === "v" ? (
      <rect key={p} x={p} y="0" width={largura} height="32" fill={cor} />
    ) : (
      <rect key={p} x="0" y={p} width="32" height={largura} fill={cor} />
    )
  );
}

export default function Camisa({ time, cores }) {
  const id = useId();
  const { base, faixas } = camisaDoTime(time, cores);
  return (
    <svg className="camisa" viewBox="0 0 32 32" aria-hidden="true">
      <clipPath id={id}><path d={CORPO} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width="32" height="32" fill={base} />
        {faixas.map((faixa, i) => <Faixa key={i} faixa={faixa} />)}
      </g>
      <path className="camisa-contorno" d={CORPO} />
    </svg>
  );
}
