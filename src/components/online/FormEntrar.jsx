import { useEffect, useState } from "react";
import { abrirCodigo, entrarNoBolao } from "../../online/banco";
import { lerCodigo } from "../../online/conversao";
import { irPara } from "../../online/useRota";
import Mensagem from "../Mensagem";
import { useTitulo } from "../../useTitulo";

// Primeiro o código, depois o nome, já sabendo em que bolão se está entrando.
export default function FormEntrar({ conta, codigo }) {
  const [texto, setTexto] = useState(codigo);
  const [pessoa, setPessoa] = useState((conta.displayName ?? "").split(" ")[0]);
  const [convite, setConvite] = useState(null);
  const [erro, setErro] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  useTitulo(convite ? `Entrar em ${convite.nome}` : "Entrar com código");

  const procurar = async (valor) => {
    const lido = lerCodigo(valor);
    if (!lido) return setErro("O código tem este formato: GOL-7K4PQ.");
    setErro(null);
    setOcupado(true);
    const r = await abrirCodigo(lido);
    setOcupado(false);
    setErro(r.erro ?? null);
    setConvite(r.convite ?? null);
  };

  // Quem chega pelo link do convite já vem com o código preenchido.
  useEffect(() => {
    if (!codigo) return;
    const espera = setTimeout(() => procurar(codigo), 0);
    return () => clearTimeout(espera);
  }, [codigo]);

  const entrar = async () => {
    if (!pessoa.trim()) return setErro("Escreva o seu nome.");
    setErro(null);
    setOcupado(true);
    const falha = await entrarNoBolao({ uid: conta.uid, pessoa: pessoa.trim(), convite });
    setOcupado(false);
    if (falha) setErro(falha);
    else irPara(`bolao/${convite.bolao}`);
  };

  const enviar = (e) => {
    e.preventDefault();
    if (ocupado) return;
    if (convite) entrar();
    else procurar(texto);
  };

  return (
    <main className="estreito">
      <a className="voltar" href="#/">Meus bolões</a>
      <h1>{convite ? `Entrar em ${convite.nome}` : "Entrar com código"}</h1>
      <form onSubmit={enviar} noValidate>
        {convite ? (
          <>
            <p className="ajuda">Bolão criado por {convite.donoNome}.</p>
            <label className="rotulo">
              Seu nome neste bolão
              <input className="campo" maxLength={40} value={pessoa} onChange={(e) => setPessoa(e.target.value)} />
            </label>
          </>
        ) : (
          <label className="rotulo">
            Código que você recebeu
            <input className="campo codigo-campo" autoComplete="off" placeholder="GOL-7K4PQ" value={texto} onChange={(e) => setTexto(e.target.value)} />
          </label>
        )}
        {erro && <Mensagem tipo="error">{erro}</Mensagem>}
        <button className="botao" disabled={ocupado}>{ocupado ? "Um instante…" : convite ? "Entrar no bolão" : "Continuar"}</button>
      </form>
    </main>
  );
}
