// Ligas que dá para seguir. O id é o usado pela fonte dos jogos.
export const LIGAS = [
  { id: 'bra.1', nome: 'Brasileirão A', regiao: 'Brasil' },
  { id: 'bra.2', nome: 'Brasileirão B', regiao: 'Brasil' },
  { id: 'bra.copa_do_brazil', nome: 'Copa do Brasil', regiao: 'Brasil' },
  { id: 'bra.camp.paulista', nome: 'Paulistão', regiao: 'Brasil' },
  { id: 'conmebol.libertadores', nome: 'Libertadores', regiao: 'América do Sul' },
  { id: 'conmebol.sudamericana', nome: 'Sul-Americana', regiao: 'América do Sul' },
  { id: 'uefa.champions', nome: 'Champions League', regiao: 'Europa' },
  { id: 'uefa.europa', nome: 'Europa League', regiao: 'Europa' },
  { id: 'ger.1', nome: 'Bundesliga', regiao: 'Europa' },
  { id: 'eng.1', nome: 'Campeonato Inglês', regiao: 'Europa' },
  { id: 'esp.1', nome: 'Campeonato Espanhol', regiao: 'Europa' },
  { id: 'ita.1', nome: 'Campeonato Italiano', regiao: 'Europa' },
  { id: 'fra.1', nome: 'Campeonato Francês', regiao: 'Europa' },
]

export const ligaConhecida = (id) => LIGAS.some((l) => l.id === id)
export const nomeDaLiga = (id) => LIGAS.find((l) => l.id === id)?.nome ?? 'Outros jogos'
