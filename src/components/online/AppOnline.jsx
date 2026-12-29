import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { observarConta } from "../../online/firebase";
import { useRota } from "../../online/useRota";
import Cabecalho from "./Cabecalho";
import FormCriar from "./FormCriar";
import FormEntrar from "./FormEntrar";
import MeusBoloes from "./MeusBoloes";
import Sala from "./Sala";
import TelaLogin from "./TelaLogin";

export default function AppOnline() {
  const [conta, setConta] = useState(undefined); // undefined: ainda conferindo; null: sem login
  const { tela, valor } = useRota();

  useEffect(() => observarConta(setConta), []);

  let conteudo;
  if (conta === undefined) conteudo = <p className="estreito" role="status">Abrindo…</p>;
  else if (!conta) conteudo = <TelaLogin convidado={tela === "entrar" && Boolean(valor)} />;
  else if (tela === "bolao" && valor) conteudo = <Sala key={valor} id={valor} conta={conta} />;
  else if (tela === "criar") conteudo = <FormCriar conta={conta} />;
  else if (tela === "entrar") conteudo = <FormEntrar key={valor} conta={conta} codigo={valor} />;
  else conteudo = <MeusBoloes conta={conta} />;

  return (
    <MotionConfig reducedMotion="user">
      <Cabecalho conta={conta} />
      {conteudo}
    </MotionConfig>
  );
}
