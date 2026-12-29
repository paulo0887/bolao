import { useState } from "react";
import CampoPlacar from "../CampoPlacar";
import Confirmacao from "../Confirmacao";
import Confronto from "../Confronto";
import Contador from "../Contador";
import ItemAnimado from "../ItemAnimado";
import Menu from "../Menu";
import Palpites from "../Palpites";
import PlacarAoVivo from "../PlacarAoVivo";
import { horaDe } from "../../datas";
import { palpiteFechado } from "../../regras";
import { descreverJogo, faltaPlacar } from "../../situacao";

// `dono` traz as ações de quem criou o bolão; para os outros é null.
export default function LinhaOnline({ jogo, aoVivo, agora, dados, uid, quemPalpitou, nomes, valor, onMudar, dono }) {
  const [excluir, setExcluir] = useState(false);
  const fechado = palpiteFechado(jogo, agora);
  const encerrado = Boolean(jogo.resultado);
  const legenda = encerrado ? "Encerrado" : descreverJogo(jogo, agora);
  const hora = horaDe(jogo);
  const seguida = dados.ligas.includes(jogo.liga);

  const opcoes = dono && [
    !encerrado && (!jogo.liga || fechado) && { texto: "Lançar resultado", acao: () => dono.abrir("resultado", jogo.id) },
    encerrado && { texto: "Corrigir placar", acao: () => dono.abrir("resultado", jogo.id) },
    encerrado && (!jogo.liga || jogo.resultadoManual) && {
      texto: jogo.liga ? "Usar placar automático" : "Desfazer resultado", acao: () => dono.desfazer(jogo.id),
    },
    !jogo.liga && !fechado && { texto: "Editar partida", acao: () => dono.abrir("partida", jogo.id) },
    (!seguida || fechado) && { texto: "Excluir partida", perigo: true, acao: () => setExcluir(true) },
  ].filter(Boolean);

  return (
    <ItemAnimado className="jogo">
      <Confronto jogo={jogo} cores={dados.cores}>
        {fechado && !encerrado && aoVivo ? <PlacarAoVivo placar={aoVivo} /> : fechado ? (
          <>
            <strong className={encerrado ? "placar" : "hora"}>
              {encerrado ? `${jogo.resultado.placarCasa} × ${jogo.resultado.placarFora}` : hora ?? "×"}
            </strong>
            {legenda && <small>{legenda}</small>}
          </>
        ) : (
          <>
            <CampoPlacar jogo={jogo} valor={valor} onMudar={onMudar} />
            <small>{legenda ?? hora}</small>
            <Contador jogo={jogo} />
          </>
        )}
      </Confronto>

      {fechado ? (
        <Palpites jogo={jogo} palpites={dados.palpites} uid={uid}>
          {dono && faltaPlacar(jogo, agora) && (
            <li><button type="button" className="botao-contorno" onClick={() => dono.abrir("resultado", jogo.id)}>Lançar resultado</button></li>
          )}
        </Palpites>
      ) : (
        <ul className="palpites" aria-label="Quem já palpitou">
          {quemPalpitou.filter((p) => p !== uid).map((p) => (
            <li key={p} className="palpite">{nomes.get(p)} <span>já palpitou</span></li>
          ))}
        </ul>
      )}

      {opcoes?.length > 0 && <Menu rotulo={`Opções de ${jogo.timeCasa} × ${jogo.timeFora}`} opcoes={opcoes} />}
      {excluir && (
        <Confirmacao
          pergunta="Excluir esta partida para todos? Os palpites dela deixam de contar."
          acao="Excluir"
          onConfirmar={() => dono.excluir(jogo.id)}
          onCancelar={() => setExcluir(false)}
        />
      )}
    </ItemAnimado>
  );
}
