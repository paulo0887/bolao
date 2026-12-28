import { sairDaConta } from "../../online/firebase";

export default function Cabecalho({ conta }) {
  return (
    <header>
      <a className="marca" href="#/">
        <img src="/favicon.svg" alt="" width="34" height="34" />
        <h1>Bolão</h1>
      </a>
      {conta && (
        <div className="perfil">
          <span>{conta.displayName}</span>
          <button type="button" className="botao-contorno" onClick={sairDaConta}>Sair da conta</button>
        </div>
      )}
    </header>
  );
}
