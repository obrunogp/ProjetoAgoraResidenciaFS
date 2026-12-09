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
  SELECT t.id, m.id, 'biologia-origem-da-vida-redi-pasteur', 3,
    'Redi e Pasteur: testando a geração espontânea',
    'Compare os experimentos de Redi e Pasteur e veja como controles e evidências ajudaram a testar a geração espontânea.',
    $$Para investigar se larvas surgiam espontaneamente da carne, **Francesco Redi** comparou frascos com carne em diferentes condições: alguns ficavam abertos, outros cobertos com gaze e outros fechados. As larvas apareciam quando as moscas tinham acesso à carne ou à gaze, onde podiam depositar ovos. A comparação indicou que as larvas vinham de ovos de moscas, e não da carne por si só.

Séculos depois, **Louis Pasteur** ferveu caldo nutritivo em frascos de pescoço curvo. O ar podia entrar, mas poeira e microrganismos ficavam retidos na curva. Enquanto o caldo não era contaminado, não havia crescimento microbiano. Quando o gargalo era quebrado ou o caldo entrava em contato com partículas retidas, microrganismos apareciam.

Esses experimentos apoiaram a **biogênese** nas condições observadas: os seres vivos estudados se originavam de outros seres vivos. Eles contestaram a geração espontânea entendida como o surgimento de organismos em matéria comum sem contaminação. Não explicaram como surgiu a primeira vida na Terra; essa é uma questão diferente, investigada por hipóteses como a evolução química.

Ao avaliar um experimento, observe o que foi comparado, o que mudou, quais evidências foram observadas e até onde a conclusão pode ir. Um resultado sustenta uma conclusão dentro das condições testadas, sem responder automaticamente a todas as perguntas sobre a vida.$$,
    '["Identificar a pergunta investigada por Redi","Reconhecer controles e evidências nos experimentos de Redi e Pasteur","Explicar o papel do gargalo curvo de Pasteur","Distinguir biogênese de hipóteses sobre a primeira origem da vida"]'::jsonb,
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
  ('ex-bio-redi-pasteur-01',1,'multiple_choice','Qual pergunta orientou o experimento de Redi com carne em frascos?','[{"key":"A","text":"As larvas surgiam da carne ou de ovos depositados por moscas?"},{"key":"B","text":"A carne poderia produzir aminoácidos com descargas elétricas?"},{"key":"C","text":"Microrganismos conseguiriam viver no espaço?"}]','{}','A','Redi investigou a origem das larvas e comparou condições com diferentes acessos das moscas à carne.'),
  ('ex-bio-redi-pasteur-02',2,'multiple_choice','Nos frascos abertos de Redi, as moscas podiam alcançar a carne. Qual resultado era esperado segundo a explicação apoiada pelo experimento?','[{"key":"A","text":"Larvas poderiam aparecer após as moscas depositarem ovos"},{"key":"B","text":"A carne se transformaria em microrganismos por causa do ar"},{"key":"C","text":"A carne produziria uma célula completa"}]','{}','A','O acesso das moscas permitia que elas depositassem ovos, dos quais se desenvolviam larvas.'),
  ('ex-bio-redi-pasteur-03',3,'word_bank','A ideia de que seres vivos se originam de outros seres vivos é chamada de _____.','[{"key":"A","text":"biogênese"},{"key":"B","text":"geração espontânea"},{"key":"C","text":"panspermia"}]','{}','A','Biogênese é o princípio de que os seres vivos observados se originam de outros seres vivos.'),
  ('ex-bio-redi-pasteur-04',4,'multiple_choice','Por que Redi usou frascos com condições diferentes de cobertura?','[{"key":"A","text":"Para comparar o que acontecia quando as moscas tinham ou não acesso à carne"},{"key":"B","text":"Para manter cada pedaço de carne em uma temperatura diferente"},{"key":"C","text":"Para impedir que qualquer forma de vida entrasse em todos os frascos"}]','{}','A','A comparação do acesso das moscas ajudou a investigar a origem das larvas.'),
  ('ex-bio-redi-pasteur-05',5,'multiple_choice','No experimento de Pasteur, qual era a função de ferver o caldo nutritivo?','[{"key":"A","text":"Eliminar microrganismos que já poderiam estar no caldo"},{"key":"B","text":"Produzir larvas a partir do líquido"},{"key":"C","text":"Impedir que o ar entrasse no frasco"}]','{}','A','A fervura reduzia microrganismos presentes inicialmente; depois, Pasteur observava se havia contaminação e crescimento.'),
  ('ex-bio-redi-pasteur-06',6,'multiple_choice','O que o pescoço curvo do frasco de Pasteur permitia?','[{"key":"A","text":"A entrada de ar, enquanto retinha poeira e partículas com microrganismos"},{"key":"B","text":"A entrada de microrganismos sem a entrada de ar"},{"key":"C","text":"A fervura contínua do caldo"}]','{}','A','O formato curvo permitia a passagem do ar, mas dificultava que partículas alcançassem o caldo.'),
  ('ex-bio-redi-pasteur-07',7,'multiple_choice','Enquanto o caldo fervido permanecia sem contato com partículas retidas na curva, o que Pasteur observou?','[{"key":"A","text":"Não havia crescimento de microrganismos no caldo"},{"key":"B","text":"O caldo se transformava em uma célula"},{"key":"C","text":"O caldo sempre ficava coberto por larvas"}]','{}','A','Sem contaminação do caldo, Pasteur não observava crescimento microbiano.'),
  ('ex-bio-redi-pasteur-08',8,'multiple_choice','Quando o gargalo era quebrado e o caldo podia ser contaminado, o que acontecia?','[{"key":"A","text":"Microrganismos podiam crescer no caldo"},{"key":"B","text":"O caldo passava a produzir moscas"},{"key":"C","text":"O ar deixava de entrar no frasco"}]','{}','A','A quebra do gargalo permitia que partículas com microrganismos alcançassem o caldo.'),
  ('ex-bio-redi-pasteur-09',9,'multiple_choice','Qual fator era importante manter comparável ao observar o efeito do acesso das moscas no experimento de Redi?','[{"key":"A","text":"O tipo de material colocado nos frascos, como a carne"},{"key":"B","text":"A cor das moscas"},{"key":"C","text":"O número de espécies de plantas próximas"}]','{}','A','Comparar frascos com o mesmo material ajuda a avaliar o efeito da diferença investigada: o acesso das moscas.'),
  ('ex-bio-redi-pasteur-10',10,'matching','Relacione cada pesquisador ao procedimento realizado.','[]','{"pairs":[{"left":"Redi","right":"Comparou carne em frascos com diferentes acessos das moscas"},{"left":"Pasteur","right":"Usou caldo fervido em frascos de pescoço curvo"}]}','A','Redi investigou larvas na carne; Pasteur estudou o crescimento de microrganismos no caldo.'),
  ('ex-bio-redi-pasteur-11',11,'multiple_choice','Qual observação apoiava a explicação de que as larvas na carne vinham de ovos de moscas?','[{"key":"A","text":"Larvas apareciam onde as moscas podiam depositar ovos, inclusive na gaze que cobria a carne"},{"key":"B","text":"Larvas apareciam igualmente em todos os frascos, mesmo sem moscas"},{"key":"C","text":"A carne produzia larvas quando era fervida"}]','{}','A','A localização das larvas acompanhava o acesso das moscas, evidência compatível com a deposição de ovos.'),
  ('ex-bio-redi-pasteur-12',12,'multiple_choice','Qual ideia os resultados de Redi e Pasteur ajudaram a questionar?','[{"key":"A","text":"A geração espontânea de organismos nas condições comuns estudadas"},{"key":"B","text":"A existência de microrganismos"},{"key":"C","text":"A possibilidade de observar evidências em experimentos"}]','{}','A','Os resultados mostraram que larvas e microrganismos observados dependiam de fontes vivas ou contaminação.'),
  ('ex-bio-redi-pasteur-13',13,'multiple_choice','Como os experimentos de Redi e Pasteur se relacionam com o de Miller e Urey?','[{"key":"A","text":"Redi e Pasteur testaram a origem de organismos em condições comuns; Miller e Urey investigaram a formação de moléculas orgânicas em condições simuladas da Terra primitiva"},{"key":"B","text":"Todos reproduziram a primeira célula viva em laboratório"},{"key":"C","text":"Miller e Urey estudaram larvas, enquanto Redi simulou a atmosfera primitiva"}]','{}','A','Os experimentos investigaram perguntas diferentes: Redi e Pasteur testaram geração espontânea; Miller e Urey estudaram síntese abiótica de moléculas orgânicas.'),
  ('ex-bio-redi-pasteur-14',14,'word_bank','Os experimentos de Redi e Pasteur apoiaram a biogênese, mas não explicaram como a primeira vida _____.','[{"key":"A","text":"surgiu"},{"key":"B","text":"foi classificada"},{"key":"C","text":"se alimenta hoje"}]','{}','A','A origem da primeira vida é uma questão distinta da origem dos organismos observados nos experimentos.'),
  ('ex-bio-redi-pasteur-15',15,'multiple_choice','Uma estudante conclui: “Pasteur provou que a vida nunca poderia surgir por processos naturais”. Qual avaliação é mais adequada?','[{"key":"A","text":"A conclusão vai além do experimento: ele mostrou que microrganismos não apareciam no caldo sem contaminação, nas condições testadas"},{"key":"B","text":"A conclusão está correta porque o experimento explicou todos os passos da origem da vida"},{"key":"C","text":"A conclusão está correta porque Pasteur impediu a entrada de ar no frasco"}]','{}','A','Uma conclusão científica precisa respeitar as condições e os limites do experimento. Pasteur testou a origem dos microrganismos no caldo, não todas as hipóteses sobre a primeira vida.')
) AS q(slug, position, interaction_type, prompt, alternatives, interaction_data, correct_key, feedback)
ON CONFLICT (slug) DO UPDATE SET
  lesson_id = EXCLUDED.lesson_id, position = EXCLUDED.position, exercise_type = EXCLUDED.exercise_type,
  interaction_type = EXCLUDED.interaction_type, prompt = EXCLUDED.prompt, alternatives = EXCLUDED.alternatives,
  interaction_data = EXCLUDED.interaction_data, correct_key = EXCLUDED.correct_key,
  feedback = EXCLUDED.feedback, editorial_status = EXCLUDED.editorial_status;

COMMIT;
