import * as motion from "motion/react-client";

export default function Mensagem({ tipo, children }) {
  return (
    <motion.div
      className={`alert alert-${tipo}`}
      role={tipo === "error" ? "alert" : "status"}
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
