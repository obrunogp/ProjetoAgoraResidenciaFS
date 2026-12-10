BEGIN;

INSERT INTO agora_track_modules(track_id,slug,position,title,summary,is_published)
SELECT t.id,'matematica-numeros-e-proporcoes',1,'Números, proporções e porcentagens',
       'Use relações entre quantidades para resolver situações do cotidiano e do ENEM.',true
FROM agora_subject_tracks t WHERE t.slug='matematica'
ON CONFLICT(slug) DO UPDATE SET track_id=EXCLUDED.track_id,position=EXCLUDED.position,
  title=EXCLUDED.title,summary=EXCLUDED.summary,is_published=true;

UPDATE agora_lessons l SET module_id=m.id,sequence_no=4,is_published=true
FROM agora_track_modules m JOIN agora_subject_tracks t ON t.id=m.track_id
WHERE t.slug='matematica' AND m.slug='matematica-numeros-e-proporcoes'
  AND l.slug='matematica-primeiros-passos';

WITH target AS (
  SELECT t.id AS track_id,m.id AS module_id FROM agora_subject_tracks t
  JOIN agora_track_modules m ON m.track_id=t.id
  WHERE t.slug='matematica' AND m.slug='matematica-numeros-e-proporcoes'
)
INSERT INTO agora_lessons(track_id,module_id,slug,sequence_no,title,summary,explanation_md,objectives,estimated_minutes,is_published)
SELECT target.track_id,target.module_id,v.slug,v.sequence_no,v.title,v.summary,v.explanation,v.objectives::jsonb,10,true
FROM target CROSS JOIN (VALUES
  ('matematica-razao-proporcao',1,'Razão e proporção','Compare quantidades e reconheça quando duas razões representam a mesma relação.',
   $$Uma **razão** compara duas quantidades por meio de uma divisão. Se uma receita usa 2 copos de água para 1 de suco concentrado, a razão entre água e concentrado é 2:1.

Uma **proporção** é uma igualdade entre razões. Por exemplo, 2/3 = 4/6. Para verificar uma proporção, podemos multiplicar os termos em cruz: em a/b = c/d, vale a × d = b × c.

**Na questão:** mantenha a mesma ordem das grandezas e confira se as unidades são comparáveis antes de calcular.$$,
   '["Interpretar razões entre grandezas","Reconhecer razões equivalentes","Verificar uma proporção por multiplicação cruzada"]'),
  ('matematica-regra-de-tres-simples',2,'Regra de três simples','Encontre um valor desconhecido quando duas grandezas variam de forma proporcional.',
   $$A **regra de três simples** organiza três valores conhecidos e um valor desconhecido de duas grandezas proporcionais.

Se mais unidades de um produto custam mais, a relação é **diretamente proporcional**. Se mais pessoas dividem o mesmo trabalho, o tempo pode diminuir: nesse caso, a relação é **inversamente proporcional**.

**Exemplo:** 3 cadernos custam R$ 24. Mantido o preço unitário, 5 cadernos custam 24 × 5 ÷ 3 = R$ 40.

**Na questão:** identifique as grandezas, decida se a relação é direta ou inversa e só então monte a proporção.$$,
   '["Identificar grandezas proporcionais","Distinguir relações diretas e inversas","Resolver uma regra de três simples"]'),
  ('matematica-porcentagem-descontos',3,'Porcentagem e descontos','Calcule percentuais em preços, pesquisas e situações do dia a dia.',
   $$**Porcentagem** significa uma razão com denominador 100. Assim, 25% = 25/100 = 0,25.

Para calcular 25% de R$ 80, fazemos 0,25 × 80 = R$ 20. Em um desconto de 25%, subtraímos esse valor: o preço final é R$ 60.

Também podemos calcular diretamente o valor final: após desconto de 25%, resta 75% do preço, então 0,75 × 80 = R$ 60.

**Na questão:** diferencie o valor do desconto do preço final e confira se o resultado faz sentido em relação ao valor inicial.$$,
   '["Converter porcentagem em fração ou decimal","Calcular percentual de uma quantidade","Distinguir desconto e preço final"]')
) AS v(slug,sequence_no,title,summary,explanation,objectives)
ON CONFLICT(slug) DO UPDATE SET track_id=EXCLUDED.track_id,module_id=EXCLUDED.module_id,
  sequence_no=EXCLUDED.sequence_no,title=EXCLUDED.title,summary=EXCLUDED.summary,
  explanation_md=EXCLUDED.explanation_md,objectives=EXCLUDED.objectives,
  estimated_minutes=EXCLUDED.estimated_minutes,is_published=true;

INSERT INTO agora_exercises(lesson_id,slug,position,exercise_type,interaction_type,prompt,alternatives,correct_key,feedback,editorial_status)
SELECT l.id,v.exercise_slug,v.position,'original','multiple_choice',v.prompt,v.alternatives::jsonb,v.correct_key,v.feedback,'approved'
FROM (VALUES
  ('matematica-razao-proporcao','ex-matematica-razao-suco',1,'Uma bebida é preparada com 3 medidas de água para cada 2 medidas de concentrado. Mantendo o sabor, quantas medidas de água são necessárias para 8 medidas de concentrado?','[{"key":"A","text":"5"},{"key":"B","text":"9"},{"key":"C","text":"12"},{"key":"D","text":"13"},{"key":"E","text":"16"}]','C','A razão água/concentrado é 3/2. Para 8 medidas de concentrado, multiplicamos 8 por 3/2 e obtemos 12 medidas de água.'),
  ('matematica-razao-proporcao','ex-matematica-proporcao-mapa',2,'Em um mapa, 2 cm representam 5 km. Mantida a escala, quantos quilômetros são representados por 6 cm?','[{"key":"A","text":"10 km"},{"key":"B","text":"12 km"},{"key":"C","text":"15 km"},{"key":"D","text":"20 km"},{"key":"E","text":"30 km"}]','C','6 cm é três vezes 2 cm. Portanto, a distância representada também triplica: 3 × 5 = 15 km.'),
  ('matematica-regra-de-tres-simples','ex-matematica-regra-tres-cadernos',1,'Quatro cadernos iguais custam R$ 28. Mantido o preço por unidade, quanto custam 7 cadernos?','[{"key":"A","text":"R$ 35"},{"key":"B","text":"R$ 42"},{"key":"C","text":"R$ 49"},{"key":"D","text":"R$ 56"},{"key":"E","text":"R$ 63"}]','C','O preço unitário é 28 ÷ 4 = R$ 7. Para 7 cadernos: 7 × 7 = R$ 49.'),
  ('matematica-regra-de-tres-simples','ex-matematica-regra-tres-torneiras',2,'Se 3 torneiras iguais enchem um tanque em 12 horas, em quanto tempo 6 torneiras iguais enchem o mesmo tanque, mantendo a mesma vazão?','[{"key":"A","text":"3 horas"},{"key":"B","text":"6 horas"},{"key":"C","text":"9 horas"},{"key":"D","text":"18 horas"},{"key":"E","text":"24 horas"}]','B','O número de torneiras dobrou. Como a quantidade de trabalho é a mesma, o tempo cai pela metade: 12 ÷ 2 = 6 horas.'),
  ('matematica-porcentagem-descontos','ex-matematica-porcentagem-desconto',1,'Uma mochila custa R$ 160 e recebe desconto de 25%. Qual é o preço final?','[{"key":"A","text":"R$ 40"},{"key":"B","text":"R$ 120"},{"key":"C","text":"R$ 125"},{"key":"D","text":"R$ 135"},{"key":"E","text":"R$ 140"}]','B','25% de R$ 160 são R$ 40. Subtraindo o desconto, 160 − 40 = R$ 120.'),
  ('matematica-porcentagem-descontos','ex-matematica-porcentagem-pesquisa',2,'Em uma turma de 40 estudantes, 30% vão de bicicleta à escola. Quantos estudantes são esses?','[{"key":"A","text":"8"},{"key":"B","text":"10"},{"key":"C","text":"12"},{"key":"D","text":"15"},{"key":"E","text":"30"}]','C','30% de 40 = 0,30 × 40 = 12 estudantes.')
) AS v(lesson_slug,exercise_slug,position,prompt,alternatives,correct_key,feedback)
JOIN agora_lessons l ON l.slug=v.lesson_slug
ON CONFLICT(slug) DO UPDATE SET lesson_id=EXCLUDED.lesson_id,position=EXCLUDED.position,
  exercise_type=EXCLUDED.exercise_type,interaction_type=EXCLUDED.interaction_type,
  prompt=EXCLUDED.prompt,alternatives=EXCLUDED.alternatives,correct_key=EXCLUDED.correct_key,
  feedback=EXCLUDED.feedback,editorial_status=EXCLUDED.editorial_status;

UPDATE agora_exercises SET editorial_status='approved' WHERE slug='ex-matematica-moedas';
UPDATE agora_subject_tracks SET next_lesson_title='Razão e proporção' WHERE slug='matematica';

COMMIT;
