import { useLayoutEffect, useRef } from "react";
import { horaDe } from "../../datas";
import { LIGAS } from "../../ligas";
import { chaveDe } from "../../online/conversao";
import { palpiteFechado } from "../../regras";
import { nomeCurto } from "../../times";
import Camisa from "../Camisa";
import { IconeCerto, IconeFiltro } from "../icones";

// Todos os jogos, do mais antigo ao mais distante, para trocar o que está na tela. Em amarelo, os que faltam palpitar.
// No celular é uma faixa que rola para o lado; no computador, uma coluna.
export default function FitaJogos({ vez, jogos, cores, aoVivo, meus, faltando, agora }) {
  const { jogo, dias, ir, liga, setLiga, verFuturos, verPassados } = vez;
  const chave = chaveDe(jogo);
  const caixa = useRef(null);
  const ligas = LIGAS.filter((l) => jogos.some((j) => j.liga === l.id));

  useLayoutEffect(() => {
    const faixa = caixa.current;
    const [f, a] = [faixa, faixa.querySelector("[aria-current]")].map((e) => e.getBoundingClientRect());
    faixa.scrollLeft += a.left - f.left - (f.width - a.width) / 2;
    faixa.scrollTop += a.top - f.top - (f.height - a.height) / 2;
  }, [chave, liga]);

  const placarOuHora = (j) => {
    const placar = j.resultado ?? (palpiteFechado(j, agora) ? aoVivo[j.externo] : null);
    if (placar) return `${placar.placarCasa}×${placar.placarFora}`;
    return j.situacao === "adiado" ? "Adiado" : horaDe(j) ?? "×";
  };

  return (
    <section className="fita" aria-label="Todos os jogos">
      {ligas.length > 1 && (
        <label className={liga ? "fita-filtro filtrando" : "fita-filtro"}>
          <IconeFiltro />
          <span aria-hidden="true">Ligas</span>
          <select className="campo" aria-label="Mostrar a liga" value={liga ?? ""} onChange={(e) => setLiga(e.target.value || null)}>
            <option value="">Todas as ligas</option>
            {ligas.map(({ id, nome }) => <option key={id} value={id}>{nome}</option>)}
          </select>
        </label>
      )}
      <div ref={caixa} className="fita-dias">
        {verPassados && <button type="button" className="fita-mais" onClick={verPassados}>Mais antigos</button>}
        {dias.map((d) => (
          <div key={d.dia} className="fita-dia">
            <h2>{d.curto}</h2>
            <ul>
              {d.jogos.map((j) => {
                const c = chaveDe(j);
                const aberto = !palpiteFechado(j, agora);
                const falta = faltando.has(c);
                const rolando = !aberto && !j.resultado && aoVivo[j.externo];
                return (
                  <li key={c}>
                    <button type="button" className={falta ? "falta" : ""} aria-current={c === chave ? "true" : undefined} onClick={() => ir(j)}>
                      <span className="par"><Camisa time={j.timeCasa} cores={cores} /><Camisa time={j.timeFora} cores={cores} /></span>
                      <span className="fita-nome">{nomeCurto(j.timeCasa)} × {nomeCurto(j.timeFora)}</span>
                      <span className={rolando ? "fita-hora ao-vivo" : "fita-hora"}>
                        {placarOuHora(j)}
                        {aberto && !falta && meus[c] && <IconeCerto />}
                      </span>
                      <span className="so-leitor">{rolando ? "Ao vivo" : falta ? "Falta palpite" : aberto && meus[c] ? "Palpite salvo" : ""}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {verFuturos && <button type="button" className="fita-mais" onClick={verFuturos}>Mais dias</button>}
      </div>
    </section>
  );
}
