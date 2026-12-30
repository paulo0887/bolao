import * as motion from "motion/react-client";

// Item de lista que entra e sai suavemente (usar dentro de <AnimatePresence>).
export default function ItemAnimado({ className, id, children }) {
  return (
    <motion.li
      id={id}
      className={className}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
    >
      {children}
    </motion.li>
  );
}
