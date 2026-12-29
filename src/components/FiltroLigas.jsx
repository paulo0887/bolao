import { LIGAS } from "../ligas";

// Só aparece quando há jogos de mais de uma liga.
export default function FiltroLigas({ jogos, valor, onMudar }) {
  const presentes = LIGAS.filter((l) => jogos.some((j) => j.liga === l.id));
  if (presentes.length < 2) return null;
  return (
    <div className="filtro" role="group" aria-label="Mostrar a liga">
      {[{ id: null, nome: "Todas as ligas" }, ...presentes].map(({ id, nome }) => (
        <button key={id} type="button" aria-pressed={id === valor} onClick={() => onMudar(id)}>{nome}</button>
      ))}
    </div>
  );
}
