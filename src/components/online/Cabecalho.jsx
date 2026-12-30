import { sairDaConta } from "../../online/firebase";
import { IconeConta } from "../icones";
import Menu from "../Menu";

export default function Cabecalho({ conta }) {
  return (
    <header>
      <a className="marca" href="#/">
        <img src="/favicon.svg" alt="" width="34" height="34" />
        <strong>Bolão</strong>
      </a>
      {conta && (
        <div className="perfil">
          <span>{conta.displayName}</span>
          <Menu rotulo="Sua conta" titulo={conta.displayName} icone={<IconeConta />} opcoes={[{ texto: "Sair da conta", acao: sairDaConta }]} />
        </div>
      )}
    </header>
  );
}
