// Fica preso embaixo da tela: o que não foi salvo precisa ser visto em qualquer ponto da lista.
export default function AvisosDePalpites({ perdidos, falhas, onEntendi, onTentar }) {
  if (perdidos.length === 0 && falhas.length === 0) return null;
  return (
    <div className="salvar">
      {perdidos.map(({ chave, texto }) => (
        <div key={chave} className="alert alert-error" role="alert">
          {texto}
          <button type="button" className="btn-sm" onClick={() => onEntendi(chave)}>Entendi</button>
        </div>
      ))}
      {falhas.length > 0 && (
        <div className="alert alert-error" role="alert">
          {falhas.length === 1 ? falhas[0].nome : `${falhas.length} palpites não foram salvos`}. {falhas[0].erro}
          <button type="button" className="btn-sm" onClick={onTentar}>Tentar de novo</button>
        </div>
      )}
    </div>
  );
}
