import { useState } from "react";
import { criarBolao } from "../../online/banco";
import { irPara } from "../../online/useRota";
import EscolhaLigas from "../EscolhaLigas";
import Mensagem from "../Mensagem";
import { useTitulo } from "../../useTitulo";

export default function FormCriar({ conta }) {
  const [nome, setNome] = useState("");
  const [pessoa, setPessoa] = useState((conta.displayName ?? "").split(" ")[0]);
  const [ligas, setLigas] = useState([]);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);
  useTitulo("Criar bolão");

  const enviar = async (e) => {
    e.preventDefault();
    if (salvando) return;
    if (!nome.trim() || !pessoa.trim()) return setErro("Preencha o nome do bolão e o seu nome.");
    if (ligas.length === 0) return setErro("Escolha pelo menos uma liga. Dá para mudar depois.");
    setErro(null);
    setSalvando(true);
    const { id, erro: falha } = await criarBolao({ uid: conta.uid, nome: nome.trim(), pessoa: pessoa.trim(), ligas });
    setSalvando(false);
    if (falha) setErro(falha);
    else irPara(`bolao/${id}`);
  };

  return (
    <main className="estreito">
      <a className="voltar" href="#/">Meus bolões</a>
      <h1>Criar bolão</h1>
      <form onSubmit={enviar} noValidate>
        <label className="rotulo">
          Nome do bolão
          <input className="campo" maxLength={60} placeholder="Ex.: Turma do trabalho" value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>
        <label className="rotulo">
          Seu nome neste bolão
          <input className="campo" maxLength={40} value={pessoa} onChange={(e) => setPessoa(e.target.value)} />
        </label>
        <EscolhaLigas marcadas={ligas} onMudar={setLigas} />
        {erro && <Mensagem tipo="error">{erro}</Mensagem>}
        <button className="botao" disabled={salvando}>{salvando ? "Criando…" : "Criar bolão"}</button>
      </form>
    </main>
  );
}
