const soNumeros = (texto) => texto.replace(/\D/g, "").slice(0, 2);

// Depois do primeiro número (ou do segundo, para quem volta e completa), vai para o outro time e, na lista de um dia, para o próximo jogo sem palpite.
function avancar(campo) {
  const outro = campo.closest(".campo-placar").querySelectorAll(".gol")[1];
  if (campo !== outro) return outro.focus();
  const doDia = [...(campo.closest(".grupo")?.querySelectorAll(".gol") ?? [])];
  doDia.slice(doDia.indexOf(campo) + 1).find((c) => c.value === "")?.focus();
}

// Dois campos de gols. `quem` completa o rótulo lido por leitores de tela.
export default function CampoPlacar({ jogo, quem, valor, onMudar, salvo, incompleto, descricao }) {
  const campo = (lado, time) => (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      enterKeyHint="next"
      className={salvo ? "gol gol-salvo" : "gol"}
      aria-label={`Gols: ${time}, em ${jogo.timeCasa} × ${jogo.timeFora}${quem ? `, palpite de ${quem}` : ""}`}
      aria-invalid={(incompleto && valor[lado] === "") || undefined}
      aria-describedby={descricao}
      value={valor[lado]}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const novo = soNumeros(e.target.value);
        const terminou = novo.length === 2 || valor[lado] === "";
        onMudar({ ...valor, [lado]: novo });
        if (novo && terminou) avancar(e.target);
      }}
    />
  );

  return (
    <span className="campo-placar">
      {campo("placarCasa", jogo.timeCasa)}
      <span aria-hidden="true">×</span>
      {campo("placarFora", jogo.timeFora)}
    </span>
  );
}
