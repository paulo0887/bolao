import { normalizar } from './regras.js'

// Camisas desenhadas nas cores dos clubes (sem usar escudos, que são marcas registradas).
// Cada faixa é [direção, cor, posições, largura] em um quadro de 32 × 32.
const PRETO = '#111111'
const BRANCO = '#ffffff'
const v = (cor, posicoes, largura) => ['v', cor, posicoes, largura]
const h = (cor, posicoes, largura) => ['h', cor, posicoes, largura]
const diagonal = (cor) => ['d', cor]

const CLUBES = [
  // Série A de 2026
  { nome: 'Athletico-PR', apelidos: ['Athletico', 'Athletico Paranaense'], base: '#c8102e', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Atlético-MG', apelidos: ['Atlético Mineiro', 'Atlético', 'Galo'], base: BRANCO, faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Bahia', base: '#1766c2', faixas: [h(BRANCO, [13], 2), h('#d3122a', [15], 4)] },
  { nome: 'Botafogo', base: BRANCO, faixas: [v(PRETO, [3, 9, 15, 21, 27], 3)] },
  { nome: 'Chapecoense', apelidos: ['Chape'], base: '#0a8a43', faixas: [h(BRANCO, [14], 3)] },
  { nome: 'Corinthians', base: BRANCO, faixas: [h(PRETO, [0], 6)] },
  { nome: 'Coritiba', apelidos: ['Coxa'], base: BRANCO, faixas: [h('#0b6b3a', [11, 18], 4)] },
  { nome: 'Cruzeiro', base: '#1240ab', faixas: [h(BRANCO, [0], 5)] },
  { nome: 'Flamengo', base: '#c8102e', faixas: [h(PRETO, [7, 15, 23], 4)] },
  { nome: 'Fluminense', base: '#7b1530', faixas: [v('#0b6b4f', [4, 14, 24], 4), v(BRANCO, [9, 19], 2)] },
  { nome: 'Grêmio', base: '#1a8fd6', faixas: [v(PRETO, [8, 20], 4), v(BRANCO, [12.5, 18.5], 1)] },
  { nome: 'Internacional', apelidos: ['Inter'], base: '#d3122a', faixas: [] },
  { nome: 'Mirassol', base: '#f5d60a', faixas: [h('#0b7a45', [0], 6)] },
  { nome: 'Palmeiras', base: '#0b7a45', faixas: [v(BRANCO, [15], 2)] },
  { nome: 'Red Bull Bragantino', apelidos: ['Bragantino', 'RB Bragantino'], base: BRANCO, faixas: [h('#c8102e', [0], 9)] },
  { nome: 'Remo', base: '#0c2a5b', faixas: [h(BRANCO, [15], 2)] },
  { nome: 'Santos', base: BRANCO, faixas: [] },
  { nome: 'São Paulo', base: BRANCO, faixas: [h('#d40d1c', [12], 3), h(PRETO, [16], 3)] },
  { nome: 'Vasco', apelidos: ['Vasco da Gama'], base: PRETO, faixas: [diagonal(BRANCO)] },
  { nome: 'Vitória', base: '#d3122a', faixas: [h(PRETO, [5, 13, 21], 4)] },
  // Outros times conhecidos
  { nome: 'Ceará', base: PRETO, faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Fortaleza', base: '#d3122a', faixas: [h('#1a3f9c', [8, 20], 6), h(BRANCO, [14, 18], 2)] },
  { nome: 'Juventude', base: '#0b7a45', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Sport', apelidos: ['Sport Recife'], base: '#c8102e', faixas: [h(PRETO, [5, 13, 21], 4)] },
  // Série B
  { nome: 'América-MG', apelidos: ['América Mineiro'], base: '#0b7a45', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Athletic', base: BRANCO, faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Atlético-GO', apelidos: ['Atlético Goianiense'], base: '#c8102e', faixas: [h(PRETO, [7, 15, 23], 4)] },
  { nome: 'Avaí', base: '#1a6fc4', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Botafogo-SP', base: BRANCO, faixas: [h('#c8102e', [11], 3), h(PRETO, [17], 3)] },
  { nome: 'CRB', base: BRANCO, faixas: [h('#d3122a', [12], 6)] },
  { nome: 'Criciúma', base: '#f5d60a', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Cuiabá', base: '#0b6b3a', faixas: [h('#f5c60a', [13], 4)] },
  { nome: 'Goiás', base: '#0a7a45', faixas: [h(BRANCO, [14], 3)] },
  { nome: 'Londrina', base: '#6fb7e6', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Náutico', base: '#d3122a', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Novorizontino', base: '#f5c60a', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Operário-PR', apelidos: ['Operário PR', 'Operário'], base: BRANCO, faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Ponte Preta', base: BRANCO, faixas: [diagonal(PRETO)] },
  { nome: 'São Bernardo', base: '#f5c60a', faixas: [h(PRETO, [14], 4)] },
  { nome: 'Vila Nova', base: '#d3122a', faixas: [h(BRANCO, [14], 3)] },
  // Europa
  { nome: 'Barcelona', base: '#a50044', faixas: [v('#004d98', [4, 14, 24], 4)] },
  { nome: 'Real Madrid', base: BRANCO, faixas: [] },
  { nome: 'Atlético de Madrid', base: '#cb3524', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Athletic Club', base: '#d3122a', faixas: [v(BRANCO, [5, 13, 21], 4)] },
  { nome: 'Real Betis', base: BRANCO, faixas: [v('#0b8a45', [5, 13, 21], 4)] },
  { nome: 'Bayern Munich', apelidos: ['Bayern', 'Bayern de Munique'], base: '#dc052d', faixas: [] },
  { nome: 'Borussia Dortmund', apelidos: ['Dortmund'], base: '#fde100', faixas: [h(PRETO, [0], 6)] },
  { nome: 'Bayer Leverkusen', apelidos: ['Leverkusen'], base: '#e32221', faixas: [h(PRETO, [0], 7)] },
  { nome: 'Werder Bremen', base: '#1d9053', faixas: [h(BRANCO, [14], 3)] },
  { nome: 'Internazionale', apelidos: ['Inter de Milão'], base: '#0068a8', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'AC Milan', apelidos: ['Milan'], base: '#d3122a', faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Juventus', base: BRANCO, faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Napoli', base: '#12a0d7', faixas: [] },
  { nome: 'Arsenal', base: '#e20520', faixas: [v(BRANCO, [0, 26], 6)] },
  { nome: 'Chelsea', base: '#034694', faixas: [] },
  { nome: 'Liverpool', base: '#c8102e', faixas: [] },
  { nome: 'Manchester City', base: '#6cabdd', faixas: [] },
  { nome: 'Manchester United', base: '#da020e', faixas: [h(PRETO, [0], 4)] },
  { nome: 'Newcastle United', apelidos: ['Newcastle'], base: BRANCO, faixas: [v(PRETO, [5, 13, 21], 4)] },
  { nome: 'Tottenham Hotspur', apelidos: ['Tottenham'], base: BRANCO, faixas: [h('#132257', [0], 5)] },
  { nome: 'Paris Saint-Germain', apelidos: ['PSG'], base: '#0a2a5e', faixas: [v(BRANCO, [11, 19], 2), v('#da291c', [13], 6)] },
  { nome: 'Sporting CP', apelidos: ['Sporting'], base: '#0b8a45', faixas: [h(BRANCO, [5, 13, 21], 4)] },
  { nome: 'FC Porto', apelidos: ['Porto'], base: BRANCO, faixas: [v('#0a4ea2', [5, 13, 21], 4)] },
  { nome: 'Benfica', base: '#e2001a', faixas: [] },
]

export const NOMES_CLUBES = CLUBES.map((c) => c.nome)

const porNome = new Map(
  CLUBES.flatMap((c) => [c.nome, ...(c.apelidos ?? [])].map((nome) => [normalizar(nome), c]))
)

const PADROES = {
  lisa: () => [],
  listras: (cor) => [v(cor, [5, 13, 21], 4)],
  aros: (cor) => [h(cor, [7, 15, 23], 4)],
  diagonal: (cor) => [diagonal(cor)],
}

const CORES_INICIAIS = ['#2f6fd0', '#d3522a', '#7a4bb5', '#e0a21b', '#1f9e8f', '#b83268']

export const clubeConhecido = (nome) => porNome.has(normalizar(nome))

// Cor escolhida pela pessoa ou, na falta dela, uma cor fixa tirada do nome.
export function corDoTime(nome, cores) {
  const chave = normalizar(nome)
  if (Object.hasOwn(cores, chave)) return cores[chave]
  const soma = [...chave].reduce((total, letra) => total + letra.codePointAt(0), 0)
  return { base: CORES_INICIAIS[soma % CORES_INICIAIS.length], detalhe: BRANCO, padrao: 'lisa' }
}

export function camisaDoTime(nome, cores) {
  const clube = porNome.get(normalizar(nome))
  if (clube) return clube
  const { base, detalhe, padrao } = corDoTime(nome, cores)
  return { base, faixas: PADROES[padrao](detalhe) }
}

// Só para telas estreitas. Fora desta lista, o nome já cabe ou quebra entre as palavras.
const CURTOS = new Map(Object.entries({
  'AFC Bournemouth': 'Bournemouth', 'Atlético de Madrid': 'Atl. Madrid', 'Bayer Leverkusen': 'Leverkusen', 'Borussia Dortmund': 'Dortmund',
  'Borussia Mönchengladbach': 'Gladbach', 'Brighton & Hove Albion': 'Brighton', 'Eintracht Frankfurt': 'Frankfurt',
  'Internazionale': 'Inter', 'Leeds United': 'Leeds', 'Manchester City': 'Man. City', 'Manchester United': 'Man. United',
  'Newcastle United': 'Newcastle', 'Nottingham Forest': 'N. Forest', 'Paris Saint-Germain': 'PSG', 'Red Bull Bragantino': 'Bragantino',
  'Tottenham Hotspur': 'Tottenham', 'West Ham United': 'West Ham', 'Wolverhampton Wanderers': 'Wolves',
}).map(([nome, curto]) => [normalizar(nome), curto]))

export const nomeCurto = (nome) => CURTOS.get(normalizar(nome)) ?? nome
