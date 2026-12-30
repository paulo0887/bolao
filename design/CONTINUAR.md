# Onde parou o bolão online (30/12/2026)

O plano está em [PLANO-ONLINE.md](PLANO-ONLINE.md). O projeto do Firebase (`bolao-c195e`) já existe e está em
`src/online/config.js`, então o site abre pedindo login. O passo a passo usado está em [GUIA-FIREBASE.md](GUIA-FIREBASE.md).

## Pronto
- Regras de segurança (`firestore.rules`) e seus testes: 11 passaram no simulador.
- Telas em `src/components/online/`: entrar com Google, Meus bolões, criar, entrar com código, sala e turma.
- Testado no simulador com duas a quatro pessoas, com respostas da ESPN imitadas: palpites se abrindo quando o jogo
  começa, resultado, correção de placar, classificação, Meus bolões, trocar código, remover pessoa, sair, voltar e
  ficar sem internet.

- Apagar bolão (só quem criou, escrevendo o nome): marca `apagado`, o que já o fecha para todos, e depois limpa os dados.
  Se parar no meio, aparece "Terminar de apagar". Precisa das regras novas no Firebase antes do site novo.

- Contador do tempo que falta para cada jogo e placar ao vivo, renovado a cada minuto. O placar ao vivo fica só na tela:
  não é gravado nem dá pontos. Na ESPN, a lista do mês chega uns 8 minutos atrasada; a do dia vem na hora.
- Visto no Firebase real em 29/12/2026: os palpites se abriram quando o jogo começou, e o resultado e os pontos
  entraram sozinhos no fim.

- Palpites salvos sozinhos (`src/salvador.js`), um jogo de cada vez, menos de um segundo depois do segundo número. O que
  ainda não chegou ao Firebase fica guardado no aparelho e é enviado depois. Se o jogo começar antes, a sala avisa.
- Aviso de quantos palpites faltam nas próximas 24 horas, "Como funciona" para todos e palpite próprio em primeiro lugar.

## Falta
- Os jogos novos só entram quando quem criou o bolão abre a página. Buscar sozinho exige um serviço fora do site
  (Cloud Functions, no plano pago, ou uma tarefa agendada com chave de serviço). Por enquanto há "Avisar quem criou".

## Corrigido nesses testes
- Quem estava com a página aberta quando o jogo começava não via os palpites dos outros. No simulador, a regra usa a
  hora em que a conexão ao vivo abriu; por isso `buscarPalpites` faz uma consulta avulsa. Gravar depois do início
  continua negado.
- Sair do bolão sem internet deixava a tela presa em "Um instante…".
- Quem saía e voltava tinha os palpites de antes, mas a turma não via "já palpitou".

## No ar
- Publicado em 30/12/2026: https://bolao-c195e.web.app, com as regras de segurança novas.
- Para publicar uma mudança: `git pull`, `npm run build` e
  `npx firebase-tools deploy --only hosting --project bolao-c195e`. Se mudar o `firestore.rules`, antes:
  `npx firebase-tools deploy --only firestore --project bolao-c195e`.

## Rodar em outro computador
1. `git clone https://github.com/paulo0887/bolao.git` e, na pasta, `npm install`
2. Site: `npm run dev`. Testes: `npm test`
3. Simulador (precisa de Java 25 ou mais novo): `npm run simulador`
4. Com ele ligado: `npm run test:seguranca`, ou `npm run dev -- --mode simulador` para abrir o site.
   No console do navegador, `entrarTeste('Ana')` entra com uma conta de mentira.

No Windows, se o simulador parar com "Unable to establish loopback connection", defina antes
`JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<uma pasta que exista>`.
