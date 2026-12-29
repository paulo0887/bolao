# Guia: ligar o bolão ao Firebase

Leva cerca de 15 minutos, no plano gratuito (Spark). Se alguma tela pedir cartão ou o plano Blaze, pare: não é preciso.
Os nomes dos botões podem mudar um pouco.

## Parte 1: no site do Firebase

1. Abra https://console.firebase.google.com e entre com a conta Google que será a dona do site.
2. Crie um projeto novo com o nome `bolao`. O Google Analytics pode ficar desligado.
3. Anote o **ID do projeto**, que aparece embaixo do nome (algo como `bolao-1a2b3`).
4. No menu, abra **Authentication** e comece a usar. Em **Sign-in method**, ative o **Google**, escolha o seu
   e-mail como e-mail de suporte e salve.
5. Ainda em Authentication, abra **Settings > Authorized domains** e adicione `localhost`. Serve para testar
   antes de publicar; depois dos testes, remova.

Não crie o banco de dados (Firestore) pelo site: o comando da parte 2 cria no lugar certo, São Paulo.
O local não pode ser trocado depois.

## Parte 2: no terminal, dentro da pasta do bolão

Troque `SEU-ID` pelo ID do projeto. Um comando por vez:

1. Entrar na conta (abre o navegador):

   ```bash
   npx firebase-tools login
   ```

2. Criar o banco e enviar as regras de segurança:

   ```bash
   npx firebase-tools deploy --only firestore --project SEU-ID
   ```

3. Registrar o site no projeto:

   ```bash
   npx firebase-tools apps:create WEB Bolao --project SEU-ID
   ```

4. Mostrar a configuração:

   ```bash
   npx firebase-tools apps:sdkconfig WEB --project SEU-ID
   ```

O último comando mostra um bloco com `apiKey`, `authDomain`, `projectId` e outros. Esse bloco não é segredo: ele vai
em `PROJETO`, no arquivo `src/online/config.js`. Quem protege os dados são as regras de segurança.

## Parte 3: testar antes de publicar

1. Rode `npm run dev` e abra o endereço que aparecer.
2. Entre com uma conta Google, crie um bolão e copie o convite.
3. Abra o convite em uma janela anônima, com outra conta Google.
4. Palpite nas duas contas em um jogo que comece logo e deixe as páginas abertas. Quando ele começar, os palpites
   devem aparecer para os dois, e não deve dar mais para mudar.

Nada disso publica o site. A publicação é um passo à parte, só com o OK do dono.
