# Ágora

Protótipo de plataforma educacional para revisão de filosofia e preparação para provas.

## Executar a plataforma

A plataforma usa uma interface em HTML, CSS e JavaScript, um backend Java com Spring Boot e PostgreSQL. Instale Node.js LTS 20+, JDK 21+ e Maven 3.6.3+, além do PostgreSQL. No Windows, a pasta `bin` da instalação padrão do PostgreSQL é detectada automaticamente; para outra localização, defina `PG_BIN`.

Execute `npm install` e `npm run db:setup` uma vez. Depois, `npm start` inicia o PostgreSQL local e executa o backend Java em `http://localhost:3000`. O setup cria uma instância local própria na porta 5434, importa os arquivos SQL de `db/` e gera credenciais locais em `.env`. Os dados do banco ficam na pasta local de dados do usuário, fora do OneDrive.

O backend Java fica em `src/main/java/br/com/agora/`; a configuração do Spring Boot está em `src/main/resources/application.properties`. Para compilar um JAR executável, use `npm run build:java`; o artefato é salvo em `target/agora-backend-1.0.0.jar`.

## Conectar o PostgreSQL

Os arquivos de esquema e conteúdo ficam em `db/`. `npm run db:setup` prepara o banco local e configura automaticamente `DATABASE_URL` e `SESSION_SECRET`. O backend Java lê essas mesmas variáveis do `.env`. Para usar outro PostgreSQL, copie `.env.example` para `.env` e substitua os valores pelas credenciais correspondentes.

Para preparar um PostgreSQL externo manualmente, aplique todos os arquivos SQL em ordem numérica, de `001-enem-questoes.sql` até `014-sessoes-e-limite-login.sql`. Eles criam e atualizam questões, usuários, trilhas, progresso, desafio diário, sessões revogáveis e limite compartilhado de login. Faça backup antes de aplicar atualizações em um banco existente.

Em sistemas Unix, com as variáveis preenchidas no terminal, os dois arquivos base podem ser aplicados assim:

```sh
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/001-enem-questoes.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/002-agora-conteudos-usuarios.sql
```

O segundo script guarda a classificação legada das questões em `enem_question_subject_review` antes de limpar o vínculo antigo `subject_id`, conforme a regra editorial descrita no próprio arquivo. Os exercícios iniciais estão como rascunho; o servidor local os exibe com esse estado. Em produção, só exercícios aprovados são servidos.

As contas continuam usando os hashes scrypt existentes e sessão assinada em cookie HttpOnly; assim, as contas criadas pelo backend Node anterior permanecem válidas. Nunca coloque `DATABASE_URL` ou `SESSION_SECRET` no HTML ou no navegador. O arquivo `.env` é local e ignorado pelo Git.

O endpoint `http://localhost:3000/api/health` mostra se o backend Java consegue acessar o banco. A interface mantém tema e estado auxiliar no `localStorage`; contas, conteúdo, respostas e progresso das trilhas usam o PostgreSQL.

## Hospedagem

Use um serviço que execute Java 21+ e um PostgreSQL gerenciado. Configure `DATABASE_URL`, `SESSION_SECRET` (chave aleatória com pelo menos 32 caracteres), `NODE_ENV=production` e `PORT` como variáveis secretas/de ambiente no provedor. O servidor escuta em todas as interfaces por padrão; mantenha-o atrás de HTTPS fornecido pelo proxy/plataforma. O cookie de sessão será `HttpOnly`, `SameSite=Lax` e `Secure` em produção. Aplique as migrações SQL de `db/` em ordem antes de iniciar o backend e restrinja o acesso de rede ao banco ao serviço da aplicação. Não use o banco local criado por `npm start` como banco de produção.

## Avatares

Os cinco mentores usam a arte compartilhada em `assets/filosofos-entediados.png`, aplicada no seletor de avatar, no hub, na trilha e nas aulas.

## Dinâmica de estudo

A trilha libera uma etapa por vez. Cada lição começa com uma explicação curta, segue para uma pergunta de múltipla escolha com confirmação e feedback imediato e, ao acertar, libera a próxima etapa. XP, sequência diária e progresso ficam salvos no navegador.

## Biblioteca visual

Abra `icon-library.html` para visualizar os 15 ícones. Os arquivos SVG individuais ficam em `assets/icons/`. Os ícones aparecem na meta diária, no hub, na trilha, nos desafios e nas conquistas.
