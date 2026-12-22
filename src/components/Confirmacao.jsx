import * as motion from "motion/react-client";

export default function Confirmacao({ pergunta, acao, onConfirmar, onCancelar }) {
  return (
    <motion.div
      className="confirmacao"
      role="alertdialog"
      aria-label={pergunta}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <span>{pergunta}</span>
      <div className="acoes">
        <button type="button" className="btn-sm btn-sm-danger" onClick={onConfirmar}>{acao}</button>
        <button type="button" className="btn-sm" autoFocus onClick={onCancelar}>Cancelar</button>
      </div>
    </motion.div>
  );
}
