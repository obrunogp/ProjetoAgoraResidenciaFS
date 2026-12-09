# Ágora

Protótipo de plataforma educacional para revisão de filosofia e preparação para provas.

## Executar a plataforma

A plataforma usa um servidor local e PostgreSQL. Instale PostgreSQL (no Windows, a pasta `bin` da instalação padrão é detectada automaticamente; para outra localização, defina `PG_BIN`), execute `npm install`, depois `npm run db:setup` uma vez e `npm start`. Acesse `http://localhost:3000`. O setup cria uma instância local própria na porta 5434, importa os arquivos SQL de `db/` e gera credenciais locais em `.env`. Os dados do banco ficam na pasta local de dados do usuário, fora do OneDrive.

## Conectar o PostgreSQL

Os arquivos de esquema e conteúdo ficam em `db/`. `npm run db:setup` prepara o banco local e configura automaticamente `DATABASE_URL` e `SESSION_SECRET`. Para usar outro PostgreSQL, copie `.env.example` para `.env` e substitua os valores pelas credenciais correspondentes.

Com as variáveis preenchidas no terminal, aplique os arquivos nesta ordem:

```sh
set -a
. ./.env
set +a
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/001-enem-questoes.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f db/002-agora-conteudos-usuarios.sql
```

O segundo script guarda a classificação legada das questões em `enem_question_subject_review` antes de limpar o vínculo antigo `subject_id`, conforme a regra editorial descrita no próprio arquivo. Os exercícios iniciais estão como rascunho; o servidor local os exibe com esse estado. Em produção, só exercícios aprovados são servidos.

As contas usam senha derivada com scrypt e sessão em cookie HttpOnly. Nunca coloque `DATABASE_URL` ou `SESSION_SECRET` no HTML ou no navegador. O arquivo `.env` é local e ignorado pelo Git.

O endpoint `http://localhost:3000/api/health` mostra se o servidor consegue acessar o banco. Sem PostgreSQL configurado, a plataforma mantém a demonstração local com `localStorage`.

## Avatares

Os cinco mentores usam a arte compartilhada em `assets/filosofos-entediados.png`, aplicada no seletor de avatar, no hub, na trilha e nas aulas.

## Dinâmica de estudo

A trilha libera uma etapa por vez. Cada lição começa com uma explicação curta, segue para uma pergunta de múltipla escolha com confirmação e feedback imediato e, ao acertar, libera a próxima etapa. XP, sequência diária e progresso ficam salvos no navegador.

## Biblioteca visual

Abra `icon-library.html` para visualizar os 15 ícones. Os arquivos SVG individuais ficam em `assets/icons/`. Os ícones aparecem na meta diária, no hub, na trilha, nos desafios e nas conquistas.
