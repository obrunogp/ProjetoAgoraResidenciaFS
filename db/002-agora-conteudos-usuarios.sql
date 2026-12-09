-- Ágora: trilhas, conteúdo didático, exercícios curtos e dados de usuários.
-- Executar depois de enem-questoes.sql no banco agora.
-- Reexecutável: chaves naturais e ON CONFLICT preservam as linhas já existentes.
BEGIN;

-- Catálogo da experiência visual de trilhas. As matérias da API são preservadas
-- separadamente porque a classificação anterior por palavras-chave precisa de revisão.
CREATE TABLE IF NOT EXISTS agora_subject_tracks (
    id bigserial PRIMARY KEY,
    slug text NOT NULL UNIQUE,
    name text NOT NULL,
    area_slug text NOT NULL CHECK (area_slug IN ('matematica','ciencias-natureza','ciencias-humanas','linguagens')),
    mentor_name text NOT NULL,
    accent_color char(7) NOT NULL,
    next_lesson_title text NOT NULL,
    sort_order smallint NOT NULL UNIQUE,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agora_lessons (
    id bigserial PRIMARY KEY,
    track_id bigint NOT NULL REFERENCES agora_subject_tracks(id),
    slug text NOT NULL UNIQUE,
    sequence_no smallint NOT NULL,
    title text NOT NULL,
    summary text NOT NULL,
    explanation_md text NOT NULL,
    objectives jsonb NOT NULL DEFAULT '[]'::jsonb,
    estimated_minutes smallint NOT NULL DEFAULT 10 CHECK (estimated_minutes BETWEEN 1 AND 120),
    is_published boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(track_id, sequence_no)
);

CREATE TABLE IF NOT EXISTS agora_exercises (
    id bigserial PRIMARY KEY,
    lesson_id bigint NOT NULL REFERENCES agora_lessons(id),
    slug text NOT NULL UNIQUE,
    position smallint NOT NULL DEFAULT 1,
    exercise_type text NOT NULL DEFAULT 'short_adaptation' CHECK (exercise_type IN ('short_adaptation','original')),
    interaction_type text NOT NULL DEFAULT 'multiple_choice' CHECK (interaction_type IN ('multiple_choice','word_bank','image_choice','matching')),
    prompt text NOT NULL,
    alternatives jsonb NOT NULL CHECK (jsonb_typeof(alternatives) = 'array'),
    interaction_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(interaction_data) = 'object'),
    correct_key char(1) NOT NULL CHECK (correct_key IN ('A','B','C','D','E')),
    feedback text NOT NULL,
    source_question_id text,
    editorial_status text NOT NULL DEFAULT 'draft' CHECK (editorial_status IN ('draft','reviewed','approved')),
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(lesson_id, position)
);

-- Candidatos herdados do classificador anterior ficam explicitamente pendentes;
-- não são usados como matéria validada na trilha do aluno.
CREATE TABLE IF NOT EXISTS enem_question_subject_review (
    question_id bigint NOT NULL REFERENCES enem_questions(id) ON DELETE CASCADE,
    proposed_track_id bigint NOT NULL REFERENCES agora_subject_tracks(id),
    status text NOT NULL DEFAULT 'needs_review' CHECK (status IN ('needs_review','approved','rejected')),
    method text NOT NULL DEFAULT 'legacy_keyword_classifier',
    confidence numeric(4,3) NOT NULL DEFAULT 0.350 CHECK (confidence BETWEEN 0 AND 1),
    reviewer_notes text,
    created_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    PRIMARY KEY(question_id, proposed_track_id)
);

-- Conta: armazenar somente hash forte de senha (Argon2id/BCrypt), nunca senha em texto.
CREATE TABLE IF NOT EXISTS agora_users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL,
    password_hash text NOT NULL,
    display_name text NOT NULL,
    role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','content_editor','admin')),
    is_active boolean NOT NULL DEFAULT true,
    email_verified_at timestamptz,
    terms_accepted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    last_login_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_agora_users_email_lower ON agora_users (lower(email));

CREATE TABLE IF NOT EXISTS agora_user_profiles (
    user_id uuid PRIMARY KEY REFERENCES agora_users(id) ON DELETE CASCADE,
    daily_goal_minutes smallint NOT NULL DEFAULT 30 CHECK (daily_goal_minutes IN (15,30,60,120)),
    preferred_days jsonb NOT NULL DEFAULT '["Seg","Ter","Qua","Qui","Sex"]'::jsonb,
    timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
    school_year smallint CHECK (school_year BETWEEN 1 AND 3),
    avatar_key text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);


-- Ajuste para as metas que o fluxo de onboarding do frontend oferece.
UPDATE agora_user_profiles SET daily_goal_minutes = CASE WHEN daily_goal_minutes <= 15 THEN 15 WHEN daily_goal_minutes <= 30 THEN 30 WHEN daily_goal_minutes <= 60 THEN 60 ELSE 120 END
WHERE daily_goal_minutes NOT IN (15,30,60,120);
ALTER TABLE agora_user_profiles ALTER COLUMN daily_goal_minutes SET DEFAULT 30;
ALTER TABLE agora_user_profiles DROP CONSTRAINT IF EXISTS agora_user_profiles_daily_goal_minutes_check;
ALTER TABLE agora_user_profiles ADD CONSTRAINT agora_user_profiles_daily_goal_minutes_check CHECK (daily_goal_minutes IN (15,30,60,120));
ALTER TABLE agora_user_profiles ADD COLUMN IF NOT EXISTS preferred_days jsonb NOT NULL DEFAULT '["Seg","Ter","Qua","Qui","Sex"]'::jsonb;
CREATE TABLE IF NOT EXISTS agora_lesson_progress (
    user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,
    lesson_id bigint NOT NULL REFERENCES agora_lessons(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'locked' CHECK (status IN ('locked','available','in_progress','completed')),
    best_score numeric(5,2) CHECK (best_score BETWEEN 0 AND 100),
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
    xp_earned integer NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
    started_at timestamptz,
    completed_at timestamptz,
    last_accessed_at timestamptz,
    PRIMARY KEY(user_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS agora_exercise_attempts (
    id bigserial PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,
    exercise_id bigint NOT NULL REFERENCES agora_exercises(id) ON DELETE CASCADE,
    attempt_no integer NOT NULL CHECK (attempt_no > 0),
    selected_key char(1) NOT NULL CHECK (selected_key IN ('A','B','C','D','E')),
    is_correct boolean NOT NULL,
    response_data jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(response_data) = 'object'),
    response_time_ms integer CHECK (response_time_ms IS NULL OR response_time_ms >= 0),
    answered_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE(user_id, exercise_id, attempt_no)
);

CREATE TABLE IF NOT EXISTS agora_subject_progress (
    user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,
    track_id bigint NOT NULL REFERENCES agora_subject_tracks(id) ON DELETE CASCADE,
    xp_total integer NOT NULL DEFAULT 0 CHECK (xp_total >= 0),
    lessons_completed integer NOT NULL DEFAULT 0 CHECK (lessons_completed >= 0),
    current_streak_days integer NOT NULL DEFAULT 0 CHECK (current_streak_days >= 0),
    longest_streak_days integer NOT NULL DEFAULT 0 CHECK (longest_streak_days >= 0),
    last_study_date date,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY(user_id, track_id)
);

CREATE TABLE IF NOT EXISTS agora_daily_activity (
    user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,
    activity_date date NOT NULL,
    minutes_studied smallint NOT NULL DEFAULT 0 CHECK (minutes_studied >= 0),
    xp_earned integer NOT NULL DEFAULT 0 CHECK (xp_earned >= 0),
    exercises_answered integer NOT NULL DEFAULT 0 CHECK (exercises_answered >= 0),
    goal_met boolean NOT NULL DEFAULT false,
    PRIMARY KEY(user_id, activity_date)
);

CREATE INDEX IF NOT EXISTS idx_agora_lessons_track_order ON agora_lessons(track_id, sequence_no);
CREATE INDEX IF NOT EXISTS idx_agora_exercises_lesson ON agora_exercises(lesson_id, position);
CREATE INDEX IF NOT EXISTS idx_agora_attempts_user_date ON agora_exercise_attempts(user_id, answered_at DESC);
CREATE INDEX IF NOT EXISTS idx_agora_question_review_status ON enem_question_subject_review(status);

-- Corrige somente a área geral, usando o campo original preservado no JSON da API.
UPDATE enem_questions
SET area_slug = raw_source->>'discipline'
WHERE raw_source->>'discipline' IN ('matematica','ciencias-natureza','ciencias-humanas','linguagens')
  AND area_slug IS DISTINCT FROM raw_source->>'discipline';

-- Catálogo visual conforme o quadro de trilhas da referência.
INSERT INTO agora_subject_tracks(slug,name,area_slug,mentor_name,accent_color,next_lesson_title,sort_order) VALUES
('matematica','Matemática','matematica','Pitágoras','#7C3AED','Regra de Três Simples',1),
('biologia','Biologia','ciencias-natureza','Robert Hooke','#16A34A','Ecologia e Cadeia Alimentar',2),
('fisica','Física','ciencias-natureza','Arquimedes','#0284C7','Velocidade Média',3),
('quimica','Química','ciencias-natureza','Demócrito','#DB2777','Separação de Misturas',4),
('historia','História','ciencias-humanas','Heródoto','#D97706','Grécia e Roma Antiga',5),
('geografia','Geografia','ciencias-humanas','Eratóstenes','#0F9D8A','Biomas Brasileiros',6),
('filosofia','Filosofia','ciencias-humanas','Sócrates','#84A917','Do Mito à Razão',7),
('sociologia','Sociologia','ciencias-humanas','Diógenes','#EA580C','Cultura e Etnocentrismo',8),
('portugues','Português','linguagens','Platão','#2563EB','Funções da Linguagem',9),
('literatura-artes','Literatura & Artes','linguagens','Homero','#4F46E5','Leitura de Imagens e Textos',10),
('ingles-espanhol','Inglês / Espanhol','linguagens','Hipátia','#E11D48','Cognatos e Falsos Cognatos',11)
ON CONFLICT(slug) DO UPDATE SET name=EXCLUDED.name,area_slug=EXCLUDED.area_slug,mentor_name=EXCLUDED.mentor_name,accent_color=EXCLUDED.accent_color,next_lesson_title=EXCLUDED.next_lesson_title,sort_order=EXCLUDED.sort_order;

-- Guarda o palpite legado para revisão editorial e remove a matéria não validada da questão.
INSERT INTO enem_question_subject_review(question_id,proposed_track_id,status,method,confidence,reviewer_notes)
SELECT q.id,t.id,'needs_review','legacy_keyword_classifier',0.350,
       'Sugestão herdada do classificador lexical; conferir enunciado e área antes de publicar.'
FROM enem_questions q
JOIN enem_subjects old_s ON old_s.id=q.subject_id
JOIN agora_subject_tracks t ON t.slug = CASE old_s.name
  WHEN 'Matemática' THEN 'matematica'
  WHEN 'Biologia' THEN 'biologia'
  WHEN 'Física' THEN 'fisica'
  WHEN 'Química' THEN 'quimica'
  WHEN 'História' THEN 'historia'
  WHEN 'Geografia' THEN 'geografia'
  WHEN 'Filosofia' THEN 'filosofia'
  WHEN 'Sociologia' THEN 'sociologia'
  WHEN 'Língua Inglesa' THEN 'ingles-espanhol'
  WHEN 'Língua Espanhola' THEN 'ingles-espanhol'
  ELSE NULL END
ON CONFLICT(question_id,proposed_track_id) DO NOTHING;
UPDATE enem_questions SET subject_id=NULL WHERE subject_id IS NOT NULL;

-- Lições iniciais: uma casa jogável por matéria, pronta para receber novas etapas em espiral.
INSERT INTO agora_lessons(track_id,slug,sequence_no,title,summary,explanation_md,objectives,estimated_minutes)
SELECT t.id,v.slug,1,v.title,v.summary,v.explanation,v.objectives::jsonb,10
FROM (VALUES
('matematica','matematica-primeiros-passos','Probabilidade sem mistério','Conte resultados possíveis e compare com o que se quer observar.',$$Probabilidade mede a chance de um resultado.

**Regra básica:** quando todos os resultados são igualmente prováveis, probabilidade = casos favoráveis ÷ casos possíveis.

**Exemplo:** ao lançar uma moeda justa duas vezes, há quatro resultados: cara-cara, cara-coroa, coroa-cara e coroa-coroa. Em dois deles aparece exatamente uma cara; a chance é 2/4 = 1/2 = 50%.

**Estratégia ENEM:** liste os resultados pequenos ou use uma tabela antes de calcular. Se a questão pede “pelo menos”, inclua todos os casos que atendem à condição. Verifique se o resultado final está entre 0 e 1 (ou entre 0% e 100%).$$,'["Listar resultados possíveis","Calcular casos favoráveis sobre casos possíveis","Converter fração em porcentagem"]'),
('biologia','biologia-fluxo-de-energia','Quem alimenta quem?','Reconheça produtores, consumidores e o sentido das setas em uma cadeia alimentar.',$$Uma cadeia alimentar mostra a transferência de matéria e energia entre organismos. As setas apontam **do alimento para quem o consome**.

- **Produtores**, como plantas e algas, fabricam matéria orgânica usando energia, geralmente pela fotossíntese.
- **Consumidores** obtêm energia ao comer outros seres.
- **Decompositores**, como fungos e muitas bactérias, reciclam nutrientes de restos e organismos mortos.

A energia diminui ao passar de um nível trófico ao seguinte, pois parte é usada no metabolismo e dissipada como calor. A matéria, por sua vez, pode circular no ecossistema.

**Na questão:** identifique quem produz alimento e siga as setas com cuidado; não confunda fluxo de energia com ciclo da matéria.$$,'["Identificar níveis tróficos","Ler corretamente as setas","Diferenciar fluxo de energia e ciclo da matéria"]'),
('fisica','fisica-velocidade-media','Distância, tempo e velocidade','Relacione quanto o móvel percorre ao tempo gasto no percurso.',$$Velocidade escalar média é a distância total percorrida dividida pelo tempo total:

**vₘ = Δs ÷ Δt**

Se um ciclista percorre 120 metros em 20 segundos, sua velocidade média é 120 ÷ 20 = **6 m/s**.

A unidade depende das medidas usadas. Para converter m/s em km/h, multiplique por 3,6; de km/h para m/s, divida por 3,6. Velocidade média não diz que o móvel manteve a mesma velocidade em cada instante.

**Na questão:** anote distância e tempo, confira se as unidades combinam e só então divida.$$,'["Usar vₘ = Δs/Δt","Interpretar unidades de velocidade","Converter entre m/s e km/h"]'),
('quimica','quimica-misturas','Como separar misturas?','Escolha o método conforme o estado físico e as propriedades dos componentes.',$$Uma mistura reúne duas ou mais substâncias. O método de separação depende do que se deseja separar e de propriedades como tamanho das partículas, densidade e ponto de ebulição.

- **Filtração:** separa sólido não dissolvido de um fluido, como areia e água.
- **Decantação:** aproveita a diferença de densidade depois que as fases se separam, como água e óleo.
- **Destilação:** usa diferenças de ponto de ebulição para separar líquidos ou recuperar o solvente de uma solução.
- **Evaporação:** remove o solvente volátil, deixando o soluto.

**Na questão:** observe se o sólido está dissolvido. Areia misturada à água pode ser filtrada; sal dissolvido não fica retido em um filtro comum.$$,'["Reconhecer misturas homogêneas e heterogêneas","Relacionar propriedade física ao método","Distinguir filtração, decantação e destilação"]'),
('historia','historia-grecia-roma','Grécia e Roma: cidadania em contexto','Compare instituições antigas sem projetar a cidadania atual sobre elas.',$$A Grécia antiga era formada por cidades-Estado com organizações distintas. Em Atenas, a democracia era direta, mas a participação política era restrita: mulheres, pessoas escravizadas e estrangeiros não tinham cidadania política.

Roma passou por Monarquia, República e Império. Na República, instituições como o Senado e diferentes magistraturas distribuíam poder de forma desigual. A expansão territorial ampliou conflitos e transformações sociais; o Império concentrou autoridade no imperador.

**Leitura histórica:** situe o período, identifique quem podia participar e pergunte quais grupos ficavam excluídos. “Democracia” e “cidadania” não tiveram sempre o mesmo alcance que têm hoje.$$,'["Situar Atenas e Roma em seus contextos","Reconhecer limites da cidadania antiga","Comparar instituições políticas sem anacronismo"]'),
('geografia','geografia-biomas-brasileiros','Biomas brasileiros e clima','Relacione clima, vegetação, água e usos humanos sem reduzir o bioma a uma única característica.',$$Bioma é um conjunto amplo de ecossistemas associado a condições de clima, solo, relevo, vegetação e fauna. No Brasil, os biomas incluem Amazônia, Cerrado, Caatinga, Mata Atlântica, Pantanal e Pampa.

A **Caatinga** ocorre principalmente em áreas de clima semiárido. Muitas plantas apresentam adaptações à falta de água, como folhas reduzidas ou armazenamento de água. Isso não significa que a região seja sem vida: há grande diversidade e espécies adaptadas às condições locais.

**Na questão:** combine localização, clima, vegetação e processos de ocupação. Desmatamento, queimadas, expansão agropecuária e fragmentação podem afetar cada bioma de formas diferentes.$$,'["Associar biomas a condições ambientais","Reconhecer adaptações da Caatinga","Relacionar uso do território e impactos ambientais"]'),
('filosofia','filosofia-do-mito-a-razao','Do mito à investigação filosófica','Entenda a passagem para explicações argumentadas como transformação gradual, não como desaparecimento imediato dos mitos.',$$Mitos oferecem narrativas compartilhadas para explicar a origem do mundo e orientar a vida coletiva. Na Grécia antiga, alguns pensadores passaram a buscar explicações por meio de argumentos e princípios naturais. Essa mudança é chamada, de modo didático, de passagem do **mito ao logos**.

Sócrates valorizava o diálogo e as perguntas para examinar crenças. A chamada **maiêutica** conduz o interlocutor a explicitar ideias, perceber contradições e construir uma resposta mais fundamentada.

Filosofar não é apenas dar opinião: é apresentar razões, examinar pressupostos e considerar objeções. Mito e filosofia coexistiram em diferentes épocas e culturas.$$,'["Distinguir narrativa mítica de investigação argumentada","Explicar o papel das perguntas socráticas","Justificar uma ideia com razões"]'),
('sociologia','sociologia-cultura','Cultura, diferença e etnocentrismo','Analise práticas culturais no contexto em que fazem sentido para seus participantes.',$$Cultura inclui conhecimentos, valores, costumes, símbolos e modos de vida aprendidos e compartilhados socialmente. Ela não é fixa nem igual para todas as pessoas de um grupo.

**Etnocentrismo** é avaliar outras práticas tomando a própria cultura como padrão superior ou “normal”. Uma postura de **relativização cultural** procura compreender uma prática em seu contexto antes de julgá-la. Isso não impede discutir direitos ou relações de poder; ajuda a evitar que a diferença seja tratada automaticamente como inferioridade.

**Na questão:** identifique quem está julgando, qual padrão usa e se o texto tenta compreender a prática no contexto social.$$,'["Definir cultura como produção social","Reconhecer julgamentos etnocêntricos","Interpretar práticas considerando contexto e poder"]'),
('portugues','portugues-funcoes-linguagem','Para que serve a mensagem?','Identifique o foco predominante da comunicação: informar, expressar, convencer ou manter contato.',$$As funções da linguagem destacam o elemento que ganha mais foco em uma mensagem. Um texto pode misturar funções, mas geralmente uma predomina.

- **Referencial:** informa sobre fatos ou contexto.
- **Emotiva:** destaca sentimentos e perspectiva de quem fala.
- **Conativa:** busca influenciar quem recebe, como em anúncios e campanhas.
- **Fática:** testa ou mantém o canal de comunicação.
- **Metalinguística:** usa a linguagem para falar da própria linguagem.
- **Poética:** destaca a construção e os efeitos da mensagem.

**Na questão:** não classifique só pelo gênero. Observe o que o texto faz e quais marcas linguísticas sustentam sua resposta.$$,'["Reconhecer o foco comunicativo","Relacionar marcas do texto à função predominante","Justificar a interpretação com elementos do texto"]'),
('literatura-artes','literatura-artes-leitura','Como ler uma obra?','Observe escolhas formais e contexto para sustentar uma interpretação, em vez de procurar uma única tradução.',$$Na literatura e nas artes, sentido é construído pela relação entre forma, tema e contexto. Em um poema, observe voz, imagens, ritmo e escolhas de palavras. Em uma imagem, observe enquadramento, cores, linhas, escala e relação entre elementos.

Uma interpretação consistente aponta evidências da obra e considera seu contexto de produção e circulação. O mesmo elemento pode produzir efeitos diferentes conforme a composição: uma cor isolada não tem significado universal.

**Na questão:** descreva primeiro o que aparece; depois explique como uma escolha formal contribui para o efeito ou tema. Evite atribuir intenção sem apoio no texto ou na imagem.$$,'["Observar recursos verbais e visuais","Relacionar forma e efeito","Sustentar interpretação com evidências da obra"]'),
('ingles-espanhol','ingles-espanhol-cognatos','Cognatos: parecidos, mas confira o contexto','Use semelhanças entre línguas como pista, não como prova automática de significado.',$$Cognatos são palavras parecidas em duas línguas e com sentido semelhante, como “important” e “importante”. **Falsos cognatos** parecem equivalentes, mas têm sentidos diferentes.

Em inglês, **actually** costuma significar “na verdade” ou “de fato”, não “atualmente”. Em espanhol, **embarazada** significa “grávida”, não “embaraçada”. O contexto da frase ajuda a confirmar a interpretação.

**Estratégia:** leia a frase inteira, identifique o papel da palavra e teste se a tradução literal faz sentido. Em questões de leitura, a ideia geral do texto costuma ser mais importante que traduzir cada palavra.$$,'["Reconhecer cognatos e falsos cognatos","Usar contexto para interpretar vocabulário","Compreender a ideia geral de uma frase"]')
) AS v(track_slug,slug,title,summary,explanation,objectives)
JOIN agora_subject_tracks t ON t.slug=v.track_slug
ON CONFLICT(slug) DO UPDATE SET title=EXCLUDED.title,summary=EXCLUDED.summary,explanation_md=EXCLUDED.explanation_md,objectives=EXCLUDED.objectives,estimated_minutes=EXCLUDED.estimated_minutes;

-- Exercícios curtos de aplicação imediata. São adaptações didáticas originais por tema;
-- não reproduzem nem são vinculadas automaticamente a um item específico do ENEM.
-- Exercícios curtos de aplicação imediata. São adaptações didáticas originais por tema;
-- não reproduzem nem são vinculadas automaticamente a um item específico do ENEM.
INSERT INTO agora_exercises(lesson_id,slug,position,exercise_type,prompt,alternatives,correct_key,feedback,editorial_status)
VALUES
((SELECT id FROM agora_lessons WHERE slug='matematica-primeiros-passos'),'ex-matematica-moedas',1,'short_adaptation','Uma moeda justa é lançada duas vezes. Qual a chance de sair exatamente uma cara?','[{"key":"A","text":"1/4"},{"key":"B","text":"1/2"},{"key":"C","text":"3/4"},{"key":"D","text":"1"},{"key":"E","text":"2"}]'::jsonb,'B','Os quatro resultados igualmente possíveis são cara-cara, cara-coroa, coroa-cara e coroa-coroa. Dois têm exatamente uma cara: 2/4 = 1/2.','draft'),
((SELECT id FROM agora_lessons WHERE slug='biologia-fluxo-de-energia'),'ex-biologia-produtor',1,'short_adaptation','Na cadeia capim → gafanhoto → sapo, qual organismo é produtor?','[{"key":"A","text":"Capim"},{"key":"B","text":"Gafanhoto"},{"key":"C","text":"Sapo"},{"key":"D","text":"Todos são consumidores"},{"key":"E","text":"Nenhum deles"}]'::jsonb,'A','O capim produz matéria orgânica pela fotossíntese. Gafanhoto e sapo são consumidores.','draft'),
((SELECT id FROM agora_lessons WHERE slug='fisica-velocidade-media'),'ex-fisica-velocidade',1,'short_adaptation','Uma pessoa percorre 120 m em 20 s. Qual é sua velocidade média?','[{"key":"A","text":"2 m/s"},{"key":"B","text":"4 m/s"},{"key":"C","text":"6 m/s"},{"key":"D","text":"20 m/s"},{"key":"E","text":"100 m/s"}]'::jsonb,'C','Use vₘ = Δs/Δt: 120 m ÷ 20 s = 6 m/s.','draft'),
((SELECT id FROM agora_lessons WHERE slug='quimica-misturas'),'ex-quimica-filtracao',1,'short_adaptation','Qual método separa areia da água?','[{"key":"A","text":"Filtração"},{"key":"B","text":"Destilação fracionada"},{"key":"C","text":"Cromatografia gasosa"},{"key":"D","text":"Fusão"},{"key":"E","text":"Liquefação"}]'::jsonb,'A','A areia não se dissolve na água e pode ficar retida no filtro enquanto a água atravessa.','draft'),
((SELECT id FROM agora_lessons WHERE slug='historia-grecia-roma'),'ex-historia-cidadania',1,'short_adaptation','Na democracia ateniense antiga, a participação política era:','[{"key":"A","text":"Universal, igual à cidadania atual"},{"key":"B","text":"Restrita a parte dos habitantes considerados cidadãos"},{"key":"C","text":"Exclusiva de pessoas estrangeiras"},{"key":"D","text":"Proibida a todos os homens livres"},{"key":"E","text":"Igual para mulheres, homens e pessoas escravizadas"}]'::jsonb,'B','A participação era limitada. Mulheres, pessoas escravizadas e estrangeiros não tinham cidadania política em Atenas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='geografia-biomas-brasileiros'),'ex-geografia-caatinga',1,'short_adaptation','Qual característica está associada à Caatinga?','[{"key":"A","text":"Clima semiárido e espécies adaptadas à falta de água"},{"key":"B","text":"Floresta equatorial permanentemente alagada em todo o bioma"},{"key":"C","text":"Ausência total de vegetação"},{"key":"D","text":"Predomínio de geleiras"},{"key":"E","text":"Clima polar durante todo o ano"}]'::jsonb,'A','A Caatinga ocupa principalmente áreas semiáridas e abriga espécies adaptadas à sazonalidade e à menor disponibilidade de água.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-socrates',1,'short_adaptation','O diálogo socrático usa perguntas principalmente para:','[{"key":"A","text":"Impedir que ideias sejam examinadas"},{"key":"B","text":"Repetir uma resposta sem justificativa"},{"key":"C","text":"Examinar crenças e construir respostas fundamentadas"},{"key":"D","text":"Substituir argumentos por votação"},{"key":"E","text":"Provar que toda opinião é igualmente verdadeira"}]'::jsonb,'C','As perguntas ajudam a explicitar ideias, testar contradições e buscar razões para uma resposta.','draft'),
((SELECT id FROM agora_lessons WHERE slug='sociologia-cultura'),'ex-sociologia-relativizacao',1,'short_adaptation','Para compreender um costume diferente do seu, qual atitude evita o etnocentrismo?','[{"key":"A","text":"Considerá-lo inferior por ser diferente"},{"key":"B","text":"Analisá-lo no contexto social em que ocorre"},{"key":"C","text":"Supor que todos os grupos têm os mesmos valores"},{"key":"D","text":"Ignorar quem participa da prática"},{"key":"E","text":"Concluir que cultura nunca muda"}]'::jsonb,'B','Considerar contexto e significado social da prática ajuda a evitar tratá-la como inferior apenas por diferir dos próprios costumes.','draft'),
((SELECT id FROM agora_lessons WHERE slug='portugues-funcoes-linguagem'),'ex-portugues-referencial',1,'short_adaptation','Uma notícia informa local, data e resultado de uma eleição. Qual função tende a predominar?','[{"key":"A","text":"Referencial"},{"key":"B","text":"Fática"},{"key":"C","text":"Emotiva"},{"key":"D","text":"Metalinguística"},{"key":"E","text":"Poética"}]'::jsonb,'A','A notícia destaca informações sobre fatos e contexto, característica da função referencial.','draft'),
((SELECT id FROM agora_lessons WHERE slug='literatura-artes-leitura'),'ex-artes-composicao',1,'short_adaptation','Em uma imagem, um elemento aparece maior e no centro. Esse recurso pode principalmente:','[{"key":"A","text":"Apagar toda relação entre os elementos"},{"key":"B","text":"Direcionar o olhar e destacar esse elemento"},{"key":"C","text":"Provar sozinho a data exata da obra"},{"key":"D","text":"Eliminar a interpretação do observador"},{"key":"E","text":"Transformar a imagem em texto verbal"}]'::jsonb,'B','Tamanho e posição central podem criar hierarquia visual e orientar o olhar; o efeito deve ser interpretado junto dos demais elementos.','draft'),
((SELECT id FROM agora_lessons WHERE slug='ingles-espanhol-cognatos'),'ex-idiomas-actually',1,'short_adaptation','Na frase “She is actually studying”, “actually” significa:','[{"key":"A","text":"Atualmente"},{"key":"B","text":"Na verdade / de fato"},{"key":"C","text":"Acidentalmente"},{"key":"D","text":"Antigamente"},{"key":"E","text":"Raramente"}]'::jsonb,'B','Nesse contexto, actually significa “na verdade” ou “de fato”. “Atualmente” costuma ser translated as currently/presently.','draft')
ON CONFLICT(slug) DO UPDATE SET lesson_id=EXCLUDED.lesson_id,prompt=EXCLUDED.prompt,alternatives=EXCLUDED.alternatives,correct_key=EXCLUDED.correct_key,feedback=EXCLUDED.feedback,editorial_status='draft';

COMMIT;
