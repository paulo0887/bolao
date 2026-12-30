import { useLayoutEffect, useRef } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-client";

const ARRASTO = 70; // quanto o dedo precisa andar para trocar de jogo

const LADOS = {
  entrar: (sentido) => ({ x: sentido * 60, opacity: 0 }),
  ficar: { x: 0, opacity: 1 },
  sair: (sentido) => ({ x: sentido * -60, opacity: 0 }),
};

// Mostra o jogo da vez e faz a troca pelo lado certo. Com `arrastar`, o dedo também passa de um para o outro.
export default function Palco({ chave, sentido, arrastar, onPassar, children }) {
  const palco = useRef(null);

  // Quem desceu até os palpites volta ao começo do jogo novo. Com os times à vista, a tela não se mexe.
  useLayoutEffect(() => {
    const times = palco.current.querySelector(".confronto");
    if (times.getBoundingClientRect().top < 0) palco.current.scrollIntoView();
  }, [chave]);

  return (
    <div ref={palco} className="palco">
      <AnimatePresence mode="popLayout" initial={false} custom={sentido}>
        <motion.article
          key={chave}
          id={`jogo-${chave}`}
          className="jogo jogo-da-vez"
          variants={LADOS}
          custom={sentido}
          initial="entrar"
          animate="ficar"
          exit="sair"
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          drag={arrastar ? "x" : false}
          dragDirectionLock
          dragSnapToOrigin
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          onDragEnd={(e, { offset }) => { if (Math.abs(offset.x) > ARRASTO) onPassar(offset.x < 0 ? 1 : -1); }}
        >
          {children}
        </motion.article>
      </AnimatePresence>
    </div>
  );
}
