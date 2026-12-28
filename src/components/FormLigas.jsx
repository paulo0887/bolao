import { useState } from "react";
import { LIGAS } from "../ligas";

const REGIOES = [...new Set(LIGAS.map((l) => l.regiao))];

function resumo(liga, dados, buscando) {
  if (!dados.ligas.includes(liga)) return "";
  const total = dados.jogos.filter((j) => j.liga === liga && !j.resultado).length;
  if (total > 0) return `${total} jogo${total > 1 ? "s" : ""}`;
  return buscando ? "Buscando" : "Sem próximos jogos";
}

export default function FormLigas({ dados, buscando, onSalvar, onPronto, onCadastrar }) {
  const [marcadas, setMarcadas] = useState(dados.ligas);

  const alternar = (id) =>
    setMarcadas(marcadas.includes(id) ? marcadas.filter((m) => m !== id) : [...marcadas, id]);

  const enviar = (e) => {
    e.preventDefault();
    onSalvar(marcadas);
    onPronto();
  };

  return (
    <form onSubmit={enviar}>
      <p className="ajuda">Os jogos e os resultados destas ligas aparecem sozinhos. No mata-mata, vale o placar dos 90 minutos.</p>
      {REGIOES.map((regiao) => (
        <fieldset key={regiao} className="ligas">
          <legend>{regiao}</legend>
          {LIGAS.filter((l) => l.regiao === regiao).map(({ id, nome }) => (
            <label key={id}>
              <input type="checkbox" checked={marcadas.includes(id)} onChange={() => alternar(id)} />
              <span>{nome}</span>
              <small>{resumo(id, dados, buscando)}</small>
            </label>
          ))}
        </fieldset>
      ))}
      <p className="ajuda">Se você desmarcar uma liga, os jogos que já têm palpites continuam no bolão.</p>
      <div className="rodape-janela">
        <button className="botao">Salvar ligas</button>
        <button type="button" className="botao-contorno" onClick={onCadastrar}>Cadastrar outro jogo</button>
      </div>
      <p className="ajuda">Jogos fornecidos pela ESPN, sem vínculo com este site.</p>
    </form>
  );
}
