import { useState } from "react";
import Camisa from "./Camisa";
import Mensagem from "./Mensagem";
import { NOMES_CLUBES, clubeConhecido, corDoTime } from "../times";
import { normalizar } from "../regras";

const PADROES = { lisa: "Lisa", listras: "Listras em pé", aros: "Listras deitadas", diagonal: "Faixa diagonal" };

function CampoTime({ rotulo, exemplo, nome, onNome, cor, onCor }) {
  const escolherCor = nome.trim() !== "" && !clubeConhecido(nome);
  const mudar = (campo) => (e) => onCor({ ...cor, [campo]: e.target.value });

  return (
    <div className="campo-time">
      <div className="campo-time-linha">
        <Camisa time={nome} cores={{ [normalizar(nome)]: cor }} />
        <label className="rotulo">
          {rotulo}
          <input className="campo" list="clubes" autoComplete="off" placeholder={exemplo} value={nome} onChange={(e) => onNome(e.target.value)} />
        </label>
      </div>
      {escolherCor && (
        <fieldset className="cores">
          <legend>Camisa de {nome.trim()}</legend>
          <label>Cor<input type="color" value={cor.base} onChange={mudar("base")} /></label>
          <label>
            Modelo
            <select className="campo" value={cor.padrao} onChange={mudar("padrao")}>
              {Object.entries(PADROES).map(([id, texto]) => <option key={id} value={id}>{texto}</option>)}
            </select>
          </label>
          {cor.padrao !== "lisa" && <label>Detalhe<input type="color" value={cor.detalhe} onChange={mudar("detalhe")} /></label>}
        </fieldset>
      )}
    </div>
  );
}

// Cadastra uma partida nova ou edita `jogo`.
export default function FormPartida({ jogo, cores, onSalvar, onPronto }) {
  const [timeCasa, setTimeCasa] = useState(jogo?.timeCasa ?? "");
  const [timeFora, setTimeFora] = useState(jogo?.timeFora ?? "");
  const [data, setData] = useState(jogo?.data ?? "");
  const [escolhas, setEscolhas] = useState({}); // cores mexidas aqui, por time
  const [erro, setErro] = useState(null);

  const corDe = (nome) => escolhas[normalizar(nome)] ?? corDoTime(nome, cores);
  const escolherCor = (nome) => (cor) => setEscolhas({ ...escolhas, [normalizar(nome)]: cor });

  const enviar = async (e) => {
    e.preventDefault();
    const mexidas = [timeCasa, timeFora]
      .filter((nome) => escolhas[normalizar(nome)])
      .map((nome) => ({ nome, ...escolhas[normalizar(nome)] }));
    const falha = await onSalvar({ id: jogo?.id, timeCasa, timeFora, data, cores: mexidas });
    setErro(falha);
    if (!falha) onPronto();
  };

  return (
    <form onSubmit={enviar} noValidate>
      <datalist id="clubes">{NOMES_CLUBES.map((nome) => <option key={nome} value={nome} />)}</datalist>
      <CampoTime rotulo="Time da casa" exemplo="Ex.: Flamengo" nome={timeCasa} onNome={setTimeCasa} cor={corDe(timeCasa)} onCor={escolherCor(timeCasa)} />
      <CampoTime rotulo="Time visitante" exemplo="Ex.: Corinthians" nome={timeFora} onNome={setTimeFora} cor={corDe(timeFora)} onCor={escolherCor(timeFora)} />
      <label className="rotulo">
        Data e hora (opcional)
        <input type="datetime-local" className="campo" value={data} onChange={(e) => setData(e.target.value)} />
      </label>
      {erro && <Mensagem tipo="error">{erro}</Mensagem>}
      <button className="botao">{jogo ? "Salvar partida" : "Cadastrar partida"}</button>
    </form>
  );
}
