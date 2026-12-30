import { useCorDaPessoa } from "../useCorDaPessoa";

// O botão de uma pessoa da turma, como no futebol de botão. `chave` é o uid ou o nome normalizado.
export default function Disco({ chave, className = "", children }) {
  const cor = useCorDaPessoa(chave);
  const longo = String(children ?? "").length > 3 ? " disco-longo" : "";
  return <span className={`disco${longo} ${className}`} style={{ "--cor-pessoa": cor }}>{children}</span>;
}
