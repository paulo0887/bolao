import { useId, useLayoutEffect, useRef } from "react";
import { IconeFechar } from "./icones";

// Janela sobre a página. O <dialog> do navegador já cuida do foco e da tecla Esc.
export default function Janela({ titulo, onFechar, children }) {
  const ref = useRef(null);
  const id = useId();

  useLayoutEffect(() => {
    const janela = ref.current;
    janela.showModal();
    janela.querySelector("form input")?.focus(); // em vez do botão Fechar
    // Fechar antes de sair da tela devolve o foco ao botão que abriu a janela.
    return () => janela.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="janela"
      aria-labelledby={id}
      onClose={() => {
        if (!ref.current?.open) onFechar();
      }}
    >
      <div className="janela-topo">
        <h2 id={id}>{titulo}</h2>
        <button type="button" className="icone" aria-label="Fechar" onClick={onFechar}><IconeFechar /></button>
      </div>
      {children}
    </dialog>
  );
}
