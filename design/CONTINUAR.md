# Onde parou o bolão online (28/12/2026)

O plano está em [PLANO-ONLINE.md](PLANO-ONLINE.md). Sem o projeto do Firebase configurado em
`src/online/config.js`, o site funciona como antes: um bolão só, salvo no navegador.

## Pronto
- Regras de segurança (`firestore.rules`) e seus testes: 10 passaram no simulador.
- Telas em `src/components/online/`: entrar com Google, Meus bolões, criar, entrar com código, sala e turma.
- Testado no simulador com duas a quatro pessoas, com respostas da ESPN imitadas: palpites se abrindo quando o jogo
  começa, resultado, correção de placar, classificação, Meus bolões, trocar código, remover pessoa, sair, voltar e
  ficar sem internet.

## Corrigido nesses testes
- Quem estava com a página aberta quando o jogo começava não via os palpites dos outros. No simulador, a regra usa a
  hora em que a conexão ao vivo abriu; por isso `buscarPalpites` faz uma consulta avulsa. Gravar depois do início
  continua negado.
- Sair do bolão sem internet deixava a tela presa em "Um instante…".
- Quem saía e voltava tinha os palpites de antes, mas a turma não via "já palpitou".

## Falta testar
- Login real do Google (o simulador usa contas de mentira).
- No Firebase real: palpites se abrindo e gravação negada depois do início, com a página já aberta.

## Falta fazer
- O dono do site cria o projeto no Firebase seguindo [GUIA-FIREBASE.md](GUIA-FIREBASE.md), e a configuração entra em `src/online/config.js`.
- Testar com duas contas reais. Publicar só com o OK do dono do site.

## Rodar em outro computador
1. `git clone -b claude/funny-cannon-tur5cj https://github.com/paulo0887/bolao.git` e, na pasta, `npm install`
2. Site: `npm run dev`. Testes: `npm test`
3. Simulador (precisa de Java 25 ou mais novo): `npm run simulador`
4. Com ele ligado: `npm run test:seguranca`, ou `npm run dev -- --mode simulador` para abrir o site.
   No console do navegador, `entrarTeste('Ana')` entra com uma conta de mentira.

No Windows, se o simulador parar com "Unable to establish loopback connection", defina antes
`JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<uma pasta que exista>`.
