# Identidade do bolão

- **Ideia:** futebol de botão. Cada pessoa da turma é um botão com a sua cor, e cada jogo é uma ficha branca sobre um fundo azul-claro.
- **Marca registrada do site:** a mesa. Quando o jogo começa, os botões aparecem no lado em que cada um apostou (casa,
  empate ou visitante) e o lado que está acertando acende em amarelo. Se a página já estava aberta, eles entram em campo.
- **Letra:** Rubik, uma família só; os pesos fazem a diferença. Licença SIL OFL 1.1.
- **Cores:** ficam no alto de `src/App.css`; as dos botões, em `src/turma.js`. São doze, todas legíveis com letra branca.
  A cor sai do identificador da pessoa, então é a mesma em todos os aparelhos. Com mais de doze pessoas, elas se repetem.
- **Dentro do bolão:** um jogo por vez, com a mesa grande. A fita traz todos os jogos, em amarelo onde falta palpite. No
  celular ela fica no alto e o dedo passa de um jogo para o outro; no computador é a coluna da esquerda, com a
  classificação à direita. A sala abre no jogo rolando ou, sem nenhum, no primeiro que falta palpitar (`src/vez.js`).
- **O que cada cor diz:** azul é o alto da página e o palpite salvo; amarelo é a ação principal e o lado que está acertando;
  escuro é o dia ou o jogo escolhido; vermelho é jogo ao vivo, pouco tempo ou erro. Nenhuma informação depende só da cor.
- **Palpite:** campo azul cheio é palpite salvo. Campo só com contorno está vazio ou por salvar.
- **Classificação:** o botão traz a posição. Só quem lidera sozinho ganha o botão grande.
- **Formas:** o que se aperta é pílula; campo tem canto de 12px; ficha, de 18px. Uma ficha nunca fica dentro de outra.
- **Ícone:** uma bola dentro do botão amarelo (`public/favicon.svg`). Na tela inicial do celular, a mesma bola sobre fundo azul.
- **Não usar:** escudos oficiais (são marcas registradas), maiúsculas em rótulos, sombra fora dos botões e dos menus.
- **Escolha:** visual aprovado em 30/12/2026, entre três propostas. Antes dele o tema era o gramado à noite, em verde-escuro.
