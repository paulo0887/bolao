import { LIGAS } from "../ligas";

const REGIOES = [...new Set(LIGAS.map((l) => l.regiao))];

// `resumo` (opcional) escreve algo ao lado de cada liga.
export default function EscolhaLigas({ marcadas, onMudar, resumo }) {
  const alternar = (id) => onMudar(marcadas.includes(id) ? marcadas.filter((m) => m !== id) : [...marcadas, id]);

  return REGIOES.map((regiao) => (
    <fieldset key={regiao} className="ligas">
      <legend>{regiao}</legend>
      {LIGAS.filter((l) => l.regiao === regiao).map(({ id, nome }) => (
        <label key={id}>
          <input type="checkbox" checked={marcadas.includes(id)} onChange={() => alternar(id)} />
          <span>{nome}</span>
          {resumo && <small>{resumo(id)}</small>}
        </label>
      ))}
    </fieldset>
  ));
}
