# Manual para baixar e executar a Ágora

Este guia explica como baixar o projeto do Google Drive e abrir a plataforma no próprio computador.

## 1. Baixar e extrair o projeto

1. Abra o link compartilhado no Google Drive.
2. Clique em **Fazer download**. Se o Drive avisar que o arquivo é grande, confirme o download.
3. Localize o arquivo `agora-para-colegas.zip` na pasta **Downloads**.
4. Extraia o ZIP. No Mac, clique duas vezes nele; no Windows, clique com o botão direito e escolha **Extrair tudo**.
5. Abra a pasta extraída `agora`.

Não abra `index.html` diretamente: a plataforma precisa do servidor local para que a prévia de avatar, o banco e as demais funções funcionem.

## 2. Instalar os programas necessários

Instale:

- **Node.js LTS 20 ou superior**, que inclui o npm.
- **JDK Java 21 ou superior**.
- **Maven 3.6.3 ou superior**.
- **PostgreSQL** com as ferramentas de linha de comando disponíveis (`initdb`, `pg_ctl`, `psql` e `createdb`).

No macOS, uma instalação do PostgreSQL que disponibilize essas ferramentas no Terminal funciona. No Windows, instale o PostgreSQL e habilite/adicone a pasta `bin` do PostgreSQL ao `PATH`. No Linux, instale o pacote PostgreSQL da distribuição.

## 3. Preparar o projeto (uma vez)

Abra o Terminal (Mac/Linux) ou o PowerShell (Windows), entre na pasta `agora` extraída e execute:

```sh
npm install
npm run db:setup
```

O primeiro comando instala as dependências. O segundo cria um banco PostgreSQL local para essa cópia do projeto e importa o conteúdo inicial. Aguarde a mensagem de conclusão.

## 4. Abrir a plataforma

Na mesma janela do Terminal/PowerShell, execute:

```sh
npm start
```

Deixe essa janela aberta enquanto estiver usando a Ágora. No Safari, Chrome ou outro navegador, acesse:

**http://localhost:3000**

Para encerrar, volte ao Terminal/PowerShell e pressione **Ctrl + C**. Nas próximas vezes, basta abrir a pasta do projeto e executar `npm start`.

## Se algo não funcionar

- **`npm` não encontrado:** instale o Node.js LTS e abra uma nova janela do Terminal/PowerShell.
- **Java ou Maven não encontrados:** instale o JDK 21+ e o Maven 3.6.3+, configure `JAVA_HOME` e, se necessário, `MAVEN_HOME`, depois abra uma nova janela do Terminal/PowerShell.
- **`initdb`, `pg_ctl`, `psql` ou `createdb` não encontrados:** instale o PostgreSQL com as ferramentas de linha de comando e configure o `PATH`.
- **A porta 3000 ou 5434 já está em uso:** feche outra cópia da Ágora ou outro serviço que esteja usando a porta e tente novamente.
- **O navegador não abre a página:** confirme que `npm start` continua executando e use exatamente `http://localhost:3000`.

## Sobre os dados

Cada colega terá uma cópia independente do banco local. Contas, progresso e respostas não serão compartilhados entre computadores. Para compartilhar dados entre o grupo, será necessário configurar um PostgreSQL hospedado e acessível pela equipe.

O ZIP não inclui senhas, `.env`, banco local nem dependências instaladas. Não compartilhe esses arquivos locais; cada computador configura sua própria cópia.
