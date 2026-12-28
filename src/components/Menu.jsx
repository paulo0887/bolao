import { useEffect, useRef, useState } from "react";

// opcoes: [{ texto, acao, perigo }]
export default function Menu({ rotulo, opcoes }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  const botao = useRef(null);

  // Tocar fora fecha. Só o onBlur não basta: o Safari não dá foco a botões clicados.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => {
      if (!caixa.current.contains(e.target)) setAberto(false);
    };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  const escolher = (acao) => {
    setAberto(false);
    botao.current.focus(); // para o foco voltar aqui quando a janela fechar
    acao();
  };

  return (
    <div
      ref={caixa}
      className={`menu${aberto ? " menu-aberto" : ""}`}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setAberto(false);
      }}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !aberto) return;
        setAberto(false);
        botao.current.focus();
      }}
    >
      <button
        ref={botao}
        type="button"
        className="icone"
        aria-label={rotulo}
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        ⋮
      </button>
      {aberto && (
        <ul className="menu-lista">
          {opcoes.map(({ texto, acao, perigo }) => (
            <li key={texto}>
              <button type="button" className={perigo ? "perigo" : ""} onClick={() => escolher(acao)}>{texto}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
