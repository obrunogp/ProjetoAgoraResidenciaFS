BEGIN;

WITH biology AS (
  SELECT id FROM agora_subject_tracks WHERE slug = 'biologia'
), origin_module AS (
  SELECT m.id
  FROM agora_track_modules m
  JOIN biology t ON t.id = m.track_id
  WHERE m.slug = 'origem-da-vida'
), lesson AS (
  INSERT INTO agora_lessons(
    track_id, module_id, slug, sequence_no, title, summary, explanation_md, objectives, estimated_minutes, is_published
  )
  SELECT t.id, m.id, 'biologia-origem-da-vida-introducao', 2,
    'Como a vida pode ter surgido?',
    'Uma primeira investigação sobre as hipóteses para a origem da vida e os experimentos que mudaram essa discussão.',
    $$A origem da vida é uma pergunta científica sobre como os primeiros sistemas vivos podem ter surgido na Terra. A resposta exata ainda é investigada. Uma hipótese científica precisa ser coerente com evidências e permitir testes ou análises.

Na hipótese da **evolução química**, moléculas simples da Terra primitiva teriam participado de etapas que levaram à formação de moléculas orgânicas e, depois, de sistemas cada vez mais organizados. Oparin e Haldane propuseram ideias importantes nesse campo.

Em 1953, Miller e Urey simularam algumas condições que se imaginava existirem na Terra primitiva. O experimento produziu moléculas orgânicas, incluindo aminoácidos. **Não criou vida** nem provou todos os passos da hipótese; mostrou que algumas moléculas orgânicas poderiam se formar sem organismos vivos nas condições testadas.

Experimentos históricos também questionaram a ideia da **geração espontânea**, segundo a qual seres vivos apareceriam diretamente de matéria sem vida nas condições comuns. Redi estudou larvas em carne e Pasteur usou frascos de pescoço de cisne. Seus resultados apoiaram a **biogênese**: nas condições investigadas, os microrganismos observados vieram de outros microrganismos.

A **panspermia** propõe que componentes da vida, ou a própria vida, possam ter vindo do espaço. Mesmo que isso ocorresse, a hipótese deslocaria a pergunta sobre a origem inicial para outro lugar; não explicaria, por si só, como a vida surgiu pela primeira vez.

**Na tarefa:** diferencie a origem química da vida dos testes contra a geração espontânea, e observe com cuidado o que cada experimento permite concluir.$$,
    '["Distinguir hipótese científica, evidência e conclusão","Compreender a hipótese da evolução química","Reconhecer o alcance dos experimentos de Miller-Urey, Redi e Pasteur","Diferenciar geração espontânea, biogênese e panspermia"]'::jsonb,
    12, true
  FROM biology t CROSS JOIN origin_module m
  ON CONFLICT (slug) DO UPDATE SET
    track_id = EXCLUDED.track_id, module_id = EXCLUDED.module_id, sequence_no = EXCLUDED.sequence_no,
    title = EXCLUDED.title, summary = EXCLUDED.summary, explanation_md = EXCLUDED.explanation_md,
    objectives = EXCLUDED.objectives, estimated_minutes = EXCLUDED.estimated_minutes, is_published = true
  RETURNING id
)
INSERT INTO agora_exercises(
  lesson_id, slug, position, exercise_type, interaction_type, prompt, alternatives, interaction_data, correct_key, feedback, editorial_status
)
SELECT lesson.id, q.slug, q.position, 'original', q.interaction_type, q.prompt,
       q.alternatives::jsonb, q.interaction_data::jsonb, q.correct_key, q.feedback, 'approved'
FROM lesson
CROSS JOIN (VALUES
  ('ex-bio-origem-01',1,'image_choice','Qual imagem representa melhor algo que a Biologia estuda?','[{"key":"A","text":"Uma bactéria observada ao microscópio","icon":"🦠"},{"key":"B","text":"Uma rocha sem sinais de vida","icon":"🪨"},{"key":"C","text":"Uma estrela distante","icon":"⭐"}]','{}','A','A Biologia estuda os seres vivos e os processos relacionados à vida. Uma bactéria é um ser vivo.'),
  ('ex-bio-origem-02',2,'word_bank','A explicação científica para a origem da vida ainda é investigada e pode ser revista diante de novas _____.','[{"key":"A","text":"evidências"},{"key":"B","text":"lendas"},{"key":"C","text":"certezas imutáveis"}]','{}','A','Evidências ajudam a testar e aperfeiçoar explicações científicas.'),
  ('ex-bio-origem-03',3,'multiple_choice','O que a hipótese da evolução química propõe, de modo geral?','[{"key":"A","text":"Moléculas simples participaram de etapas que levaram a sistemas cada vez mais complexos"},{"key":"B","text":"Um organismo completo apareceu de repente em qualquer ambiente atual"},{"key":"C","text":"A vida chegou necessariamente pronta de outro planeta"}]','{}','A','A hipótese propõe etapas de organização química anteriores aos primeiros sistemas vivos.'),
  ('ex-bio-origem-04',4,'multiple_choice','Oparin e Haldane ficaram associados a ideias sobre:','[{"key":"A","text":"A evolução química de moléculas na Terra primitiva"},{"key":"B","text":"A descoberta da estrutura do DNA"},{"key":"C","text":"A classificação dos planetas do Sistema Solar"}]','{}','A','Oparin e Haldane desenvolveram propostas sobre etapas químicas que poderiam anteceder a vida.'),
  ('ex-bio-origem-05',5,'image_choice','Miller e Urey montaram um aparelho para simular algumas condições da Terra primitiva. Qual resultado foi obtido?','[{"key":"A","text":"Moléculas orgânicas, incluindo aminoácidos","icon":"🧪"},{"key":"B","text":"Uma célula viva completa","icon":"🧫"},{"key":"C","text":"Um organismo capaz de se reproduzir","icon":"🧬"}]','{}','A','O experimento produziu algumas moléculas orgânicas. Não produziu células nem vida.'),
  ('ex-bio-origem-06',6,'multiple_choice','Qual conclusão é sustentada pelo experimento de Miller e Urey?','[{"key":"A","text":"Algumas moléculas orgânicas podem se formar sem seres vivos nas condições simuladas"},{"key":"B","text":"A origem da vida foi reproduzida por completo em laboratório"},{"key":"C","text":"Todas as condições da Terra primitiva foram conhecidas com certeza"}]','{}','A','O resultado apoiou a possibilidade de formação abiótica de moléculas orgânicas nas condições testadas, mas não explicou todos os passos até a vida.'),
  ('ex-bio-origem-07',7,'matching','Combine cada proposta com a ideia que a descreve.','[]','{"pairs":[{"left":"Evolução química","right":"Etapas químicas podem ter antecedido os primeiros sistemas vivos"},{"left":"Panspermia","right":"A vida ou seus componentes poderiam ter vindo do espaço"}]}','A','Evolução química investiga etapas na Terra; panspermia considera uma possível origem ou transporte a partir do espaço.'),
  ('ex-bio-origem-08',8,'multiple_choice','A ideia de que organismos surgem diretamente de matéria sem vida em condições comuns ficou conhecida historicamente como:','[{"key":"A","text":"Geração espontânea"},{"key":"B","text":"Seleção natural"},{"key":"C","text":"Biotecnologia"}]','{}','A','Geração espontânea era a antiga ideia de que seres vivos poderiam surgir diretamente de matéria não viva nas condições observadas.'),
  ('ex-bio-origem-09',9,'word_bank','A ideia de que seres vivos se originam de outros seres vivos é chamada de _____.','[{"key":"A","text":"biogênese"},{"key":"B","text":"panspermia"},{"key":"C","text":"evolução química"}]','{}','A','Biogênese é o princípio de que seres vivos vêm de outros seres vivos, como observado nos experimentos históricos de Redi e Pasteur.'),
  ('ex-bio-origem-10',10,'multiple_choice','No experimento de Redi, alguns pedaços de carne ficaram em frascos cobertos e outros expostos às moscas. O que a comparação ajudava a investigar?','[{"key":"A","text":"Se as larvas apareciam sem acesso das moscas à carne"},{"key":"B","text":"Se a carne podia produzir aminoácidos em uma descarga elétrica"},{"key":"C","text":"Se microrganismos sobreviviam no espaço"}]','{}','A','Redi comparou condições com e sem acesso das moscas. As larvas apareceram onde as moscas podiam depositar ovos.'),
  ('ex-bio-origem-11',11,'matching','Relacione o pesquisador ao experimento ou resultado.','[]','{"pairs":[{"left":"Redi","right":"Estudou larvas em carne com diferentes acessos às moscas"},{"left":"Pasteur","right":"Usou frascos de pescoço de cisne para estudar microrganismos"}]}','A','Redi investigou a origem das larvas na carne; Pasteur mostrou que o caldo permanecia sem microrganismos enquanto não recebia contaminação.'),
  ('ex-bio-origem-12',12,'multiple_choice','No experimento dos frascos de pescoço de cisne, o caldo fervido permanecia sem microrganismos enquanto não havia contaminação. Qual interpretação é mais adequada?','[{"key":"A","text":"Nas condições testadas, os microrganismos vieram de outros microrganismos presentes no ambiente"},{"key":"B","text":"O caldo fervido transformou-se em um ser vivo"},{"key":"C","text":"O experimento mostrou exatamente como a primeira vida surgiu na Terra"}]','{}','A','O pescoço do frasco deixava o ar passar, mas retinha partículas com microrganismos. Quando havia contaminação, o caldo podia apresentar crescimento.'),
  ('ex-bio-origem-13',13,'multiple_choice','Por que o experimento de Miller e Urey não prova sozinho como a vida surgiu?','[{"key":"A","text":"Porque produziu moléculas orgânicas, mas não reproduziu todos os passos até um sistema vivo"},{"key":"B","text":"Porque não utilizou nenhuma condição controlada"},{"key":"C","text":"Porque mostrou que moléculas orgânicas só existem em seres vivos"}]','{}','A','O experimento teve um resultado importante, mas sua conclusão é limitada à formação de algumas moléculas nas condições simuladas.'),
  ('ex-bio-origem-14',14,'word_bank','A panspermia pode sugerir de onde a vida ou seus componentes teriam vindo, mas não explica necessariamente como a vida _____.','[{"key":"A","text":"surgiu pela primeira vez"},{"key":"B","text":"se reproduz hoje"},{"key":"C","text":"é estudada pela Biologia"}]','{}','A','Mesmo que componentes viessem do espaço, ainda seria preciso explicar como a vida se originou inicialmente.'),
  ('ex-bio-origem-15',15,'multiple_choice','Qual resumo reúne melhor o que aprendemos sobre as hipóteses e os experimentos da origem da vida?','[{"key":"A","text":"A origem exata segue em investigação; experimentos oferecem evidências e conclusões limitadas às condições testadas"},{"key":"B","text":"Miller e Urey criaram vida, e Redi descobriu a primeira célula"},{"key":"C","text":"A panspermia explica por completo a origem inicial da vida"}]','{}','A','A ciência investiga a origem da vida com hipóteses e evidências. Cada experimento permite conclusões específicas, sem resolver sozinho toda a questão.')
) AS q(slug, position, interaction_type, prompt, alternatives, interaction_data, correct_key, feedback)
ON CONFLICT (slug) DO UPDATE SET
  lesson_id = EXCLUDED.lesson_id, position = EXCLUDED.position, exercise_type = EXCLUDED.exercise_type,
  interaction_type = EXCLUDED.interaction_type, prompt = EXCLUDED.prompt, alternatives = EXCLUDED.alternatives,
  interaction_data = EXCLUDED.interaction_data, correct_key = EXCLUDED.correct_key,
  feedback = EXCLUDED.feedback, editorial_status = EXCLUDED.editorial_status;

COMMIT;
