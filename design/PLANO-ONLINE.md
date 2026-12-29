# Plano: bolões online com código

Situação: proposta, aguardando aprovação. Prévia clicável em `previa-salas.html`.

## Decisões
- Cada pessoa entra com a conta Google e só mexe nos próprios palpites.
- Um bolão tem nome, ligas, código, dono, participantes, palpites e classificação próprios.
- Antes de o jogo começar aparece só quem já palpitou; depois, os placares de todos.
- O dono muda as ligas, corrige placares, troca o código e remove participantes.
- Firebase, plano Spark (sem cartão): Authentication, Firestore e Hosting.

## Dados (Firestore)
- `codigos/{codigo}`: qual bolão ele abre. Pode ser consultado um a um, nunca listado.
- `boloes/{id}`: nome, dono, ligas, código.
- `boloes/{id}/participantes/{uid}`: nome e foto.
- `boloes/{id}/jogos/{externo}`: times, início e correção de placar. Só o dono grava.
- `boloes/{id}/jogos/{externo}/marcas/{uid}`: "já palpitou", sem o placar.
- `boloes/{id}/jogos/{externo}/palpites/{uid}`: o placar. A regra do servidor compara a hora com o início do jogo:
  antes, só o autor lê e grava; depois, todos do bolão leem e ninguém grava.

## Limites (páginas oficiais, 28/12/2026)
- Firestore: 50 mil leituras, 20 mil gravações e 20 mil exclusões por dia; 1 GiB guardado.
- Hosting: 10 GB guardados e 360 MB por dia de tráfego.
- Ao passar do limite no Spark, o serviço para em vez de cobrar.
- Para economizar leituras, palpites de jogos já começados ficam guardados no aparelho, porque não mudam mais.

## Limitações conhecidas
- Cloud Functions exigem o plano pago. Por isso, é o navegador do dono que atualiza a lista e os horários dos jogos.
  Se ele ficar semanas sem abrir, jogos novos e horários remarcados demoram a entrar.
- Os resultados vêm da ESPN, em cada aparelho; a fonte não é oficial.

## Etapas
1. Dono do projeto cria o projeto no Firebase (com guia).
2. Login, "Meus bolões", criar e entrar com código.
3. Palpites, regras de segurança e classificação por bolão, testados no emulador, sem dados reais.
4. Teste com duas contas.
5. Publicação, só depois de aprovada.
6. Oferecer levar para um bolão novo o que já existir salvo no navegador.
