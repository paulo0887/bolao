# Onde parou o bolão online (28/12/2026)

O plano está em [PLANO-ONLINE.md](PLANO-ONLINE.md). Sem o projeto do Firebase configurado em
`src/online/config.js`, o site funciona como antes: um bolão só, salvo no navegador.

## Pronto
- Regras de segurança (`firestore.rules`) e seus testes: 9 passaram no simulador.
- Telas em `src/components/online/`: entrar com Google, Meus bolões, criar, entrar com código, sala e turma.
- Testado no simulador com duas pessoas: criar bolão com jogos reais, entrar pelo link do convite,
  palpitar e ver só "já palpitou" do outro.

## Falta testar
- Palpites se abrindo quando o jogo começa, resultado lançado e classificação (o teste foi interrompido aqui).
- Tela Meus bolões com bolões, sair do bolão, remover pessoa, trocar código, ficar sem internet.
- Últimos ajustes visuais: seta em "Meus bolões" e aviso de "salvo" que some em 6 segundos.
- Login real do Google (o simulador usa contas de mentira).

## Falta fazer
- O dono do site cria o projeto no Firebase, com um passo a passo, e a configuração entra em `src/online/config.js`.
- Testar com duas contas reais. Publicar só com o OK do dono do site.

## Rodar em outro computador
1. `git clone -b melhorias-basicas https://github.com/paulo0887/bolao.git` e, na pasta, `npm install`
2. Site: `npm run dev`. Testes: `npm test`
3. Simulador (precisa de Java 21 ou mais novo): `npm run simulador`
4. Com ele ligado: `npm run test:seguranca`, ou `npm run dev -- --mode simulador` para abrir o site.
   No console do navegador, `entrarTeste('Ana')` entra com uma conta de mentira.

No Windows, se o simulador parar com "Unable to establish loopback connection", defina antes
`JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=<uma pasta que exista>`.
