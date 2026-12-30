import { LIGAS } from "../ligas";
import { useCelular } from "../useCelular";

// Só aparece quando há jogos de mais de uma liga. No celular é uma lista de escolha, para caber ao lado dos dias.
export default function FiltroLigas({ jogos, valor, onMudar }) {
  const celular = useCelular();
  const presentes = LIGAS.filter((l) => jogos.some((j) => j.liga === l.id));
  if (presentes.length < 2) return null;
  const opcoes = [{ id: null, nome: "Todas as ligas" }, ...presentes];

  if (celular) {
    return (
      <select className="campo filtro-lista" aria-label="Mostrar a liga" value={valor ?? ""} onChange={(e) => onMudar(e.target.value || null)}>
        {opcoes.map(({ id, nome }) => <option key={id} value={id ?? ""}>{nome}</option>)}
      </select>
    );
  }
  return (
    <div className="filtro" role="group" aria-label="Mostrar a liga">
      {opcoes.map(({ id, nome }) => (
        <button key={id} type="button" aria-pressed={id === valor} onClick={() => onMudar(id)}>{nome}</button>
      ))}
    </div>
  );
}
