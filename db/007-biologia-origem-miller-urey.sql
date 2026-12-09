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
  SELECT t.id, m.id, 'biologia-origem-da-vida-miller-urey', 4,
    'Miller e Urey: moléculas antes da vida',
    'Entenda o que o experimento simulou, quais moléculas produziu e por que seu resultado não equivale à criação de vida.',
    $$Na década de 1920, **Aleksandr Oparin** e **J. B. S. Haldane** propuseram, de forma independente, que moléculas simples da Terra primitiva poderiam ter passado por transformações químicas antes do surgimento dos primeiros sistemas vivos. Essa ideia ficou conhecida como **evolução química**.

Em 1953, **Stanley Miller**, orientado por **Harold Urey**, montou um experimento para investigar uma parte dessa hipótese. O aparelho continha água aquecida e uma mistura de gases escolhida para representar uma proposta de atmosfera primitiva. Descargas elétricas simulavam uma fonte de energia, como relâmpagos. O sistema era fechado e os materiais circulavam pelo aparelho.

Após alguns dias, foram detectadas moléculas orgânicas, entre elas aminoácidos. O resultado mostrou que moléculas orgânicas podiam se formar a partir de substâncias não vivas nas condições simuladas. **O experimento não produziu uma célula nem criou vida.**

O modelo de Miller e Urey não era uma reprodução completa da Terra primitiva. A composição da atmosfera antiga ainda é estudada, e diferentes condições podem levar a resultados diferentes. Por isso, a conclusão precisa ficar dentro do alcance do experimento: ele ofereceu evidência de síntese abiótica de algumas moléculas orgânicas, sem demonstrar todos os passos até a vida.

Compare as perguntas: Redi e Pasteur investigaram se larvas ou microrganismos apareciam espontaneamente nas condições observadas; Miller e Urey investigaram se algumas moléculas orgânicas poderiam se formar sem seres vivos. São experimentos diferentes, sobre etapas e problemas diferentes.$$,
    '["Descrever o objetivo e o modelo do experimento de Miller e Urey","Reconhecer a formação de moléculas orgânicas como resultado","Distinguir síntese abiótica de criação de vida","Avaliar os limites de uma conclusão experimental","Comparar Miller e Urey com Redi e Pasteur"]'::jsonb,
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
  ('ex-bio-miller-urey-01',1,'multiple_choice','O que a hipótese da evolução química propõe, de modo geral?','[{"key":"A","text":"Moléculas simples poderiam passar por etapas químicas antes dos primeiros sistemas vivos"},{"key":"B","text":"Uma célula completa aparece espontaneamente em qualquer ambiente atual"},{"key":"C","text":"A vida só pode surgir quando uma mosca alcança a carne"}]','{}','A','A hipótese considera transformações químicas graduais anteriores aos primeiros sistemas vivos.'),
  ('ex-bio-miller-urey-02',2,'multiple_choice','Quem realizou o experimento de 1953 que simulou condições propostas para a Terra primitiva?','[{"key":"A","text":"Stanley Miller, orientado por Harold Urey"},{"key":"B","text":"Francesco Redi, orientado por Louis Pasteur"},{"key":"C","text":"Oparin e Haldane, trabalhando juntos no mesmo aparelho"}]','{}','A','Miller realizou o experimento sob orientação de Urey. Oparin e Haldane haviam proposto ideias de evolução química.'),
  ('ex-bio-miller-urey-03',3,'word_bank','No aparelho de Miller e Urey, descargas elétricas representavam uma fonte de energia, como _____.','[{"key":"A","text":"relâmpagos"},{"key":"B","text":"raízes de plantas"},{"key":"C","text":"ovos de moscas"}]','{}','A','As descargas elétricas simulavam uma fonte de energia que poderia estar presente no ambiente da Terra primitiva.'),
  ('ex-bio-miller-urey-04',4,'multiple_choice','Por que havia água aquecida circulando no aparelho?','[{"key":"A","text":"Para representar a água e o ciclo de evaporação e condensação do modelo experimental"},{"key":"B","text":"Para fazer nascer células dentro do recipiente"},{"key":"C","text":"Para impedir que qualquer reação química ocorresse"}]','{}','A','O aparelho simulava um ciclo de água aquecida, vapor, resfriamento e circulação dentro do sistema.'),
  ('ex-bio-miller-urey-05',5,'multiple_choice','Qual foi um resultado observado por Miller e Urey?','[{"key":"A","text":"Formação de moléculas orgânicas, incluindo aminoácidos"},{"key":"B","text":"Formação de uma célula viva capaz de se reproduzir"},{"key":"C","text":"Aparecimento de larvas na água aquecida"}]','{}','A','O experimento produziu algumas moléculas orgânicas, entre elas aminoácidos, mas não produziu vida.'),
  ('ex-bio-miller-urey-06',6,'multiple_choice','O que o experimento de Miller e Urey não produziu?','[{"key":"A","text":"Uma célula viva ou um organismo"},{"key":"B","text":"Moléculas orgânicas"},{"key":"C","text":"Aminoácidos"}]','{}','A','O resultado incluiu moléculas orgânicas; não houve formação de célula ou organismo.'),
  ('ex-bio-miller-urey-07',7,'matching','Relacione cada experimento à pergunta investigada.','[]','{"pairs":[{"left":"Miller e Urey","right":"Algumas moléculas orgânicas podem se formar sem seres vivos?"},{"left":"Redi","right":"As larvas surgem da carne ou de ovos depositados por moscas?"}]}','A','Miller e Urey investigaram a síntese de moléculas; Redi comparou a origem das larvas em condições com diferentes acessos das moscas.'),
  ('ex-bio-miller-urey-08',8,'multiple_choice','Qual conclusão é sustentada pelo resultado do experimento?','[{"key":"A","text":"Algumas moléculas orgânicas podem se formar a partir de substâncias não vivas nas condições simuladas"},{"key":"B","text":"A primeira célula foi criada no aparelho"},{"key":"C","text":"Todas as condições da Terra primitiva foram reproduzidas com exatidão"}]','{}','A','A conclusão se limita à formação de algumas moléculas orgânicas no modelo usado.'),
  ('ex-bio-miller-urey-09',9,'multiple_choice','Por que o aparelho era um modelo, e não uma cópia exata da Terra primitiva?','[{"key":"A","text":"Ele representava algumas condições escolhidas, enquanto a atmosfera antiga e seus ambientes são objeto de investigação"},{"key":"B","text":"Porque o aparelho não continha nenhuma substância"},{"key":"C","text":"Porque não havia circulação de materiais nem fonte de energia"}]','{}','A','Experimentos simulam aspectos selecionados de um sistema; não reproduzem integralmente toda a Terra antiga.'),
  ('ex-bio-miller-urey-10',10,'multiple_choice','A mistura de gases escolhida no experimento representa:','[{"key":"A","text":"Uma proposta de condições da atmosfera primitiva usada no modelo"},{"key":"B","text":"A composição definitivamente comprovada da atmosfera antiga"},{"key":"C","text":"O ar atual dentro de uma floresta"}]','{}','A','A mistura representava uma hipótese experimental. A composição da atmosfera primitiva continua sendo estudada.'),
  ('ex-bio-miller-urey-11',11,'multiple_choice','Como a conclusão de Miller e Urey se diferencia dos resultados de Pasteur?','[{"key":"A","text":"Miller e Urey estudaram a formação abiótica de moléculas; Pasteur investigou a contaminação e o crescimento de microrganismos no caldo"},{"key":"B","text":"Ambos provaram que uma célula completa surge espontaneamente"},{"key":"C","text":"Pasteur simulou relâmpagos, enquanto Miller estudou moscas sobre a carne"}]','{}','A','Os experimentos trataram de perguntas distintas: síntese de moléculas orgânicas e origem dos microrganismos observados no caldo.'),
  ('ex-bio-miller-urey-12',12,'word_bank','A formação de moléculas orgânicas sem participação de seres vivos é chamada de síntese _____.','[{"key":"A","text":"abiótica"},{"key":"B","text":"biogênica"},{"key":"C","text":"reprodutiva"}]','{}','A','Abiótico significa sem vida; o termo descreve a formação de moléculas a partir de substâncias não vivas.'),
  ('ex-bio-miller-urey-13',13,'multiple_choice','Qual informação seria necessária para afirmar que Miller e Urey explicaram toda a origem da vida?','[{"key":"A","text":"Evidências para os passos seguintes, da química prebiótica até sistemas vivos"},{"key":"B","text":"Apenas detectar um aminoácido no aparelho"},{"key":"C","text":"Observar uma descarga elétrica no experimento"}]','{}','A','Detectar moléculas orgânicas não explica, por si só, todos os passos até sistemas vivos.'),
  ('ex-bio-miller-urey-14',14,'multiple_choice','Uma estudante diz: “Miller e Urey provaram que a vida surgiu exatamente como no aparelho”. Qual correção é mais adequada?','[{"key":"A","text":"O experimento mostrou que algumas moléculas orgânicas podiam se formar nas condições simuladas, sem demonstrar a origem completa da vida"},{"key":"B","text":"A afirmação está certa porque o aparelho produziu uma célula"},{"key":"C","text":"O experimento não produziu nenhuma evidência química"}]','{}','A','A conclusão precisa refletir o resultado observado e os limites do modelo.'),
  ('ex-bio-miller-urey-15',15,'multiple_choice','Qual resumo conecta melhor a evolução química, Miller e Urey e os limites experimentais?','[{"key":"A","text":"A evolução química propõe etapas anteriores à vida; Miller e Urey mostraram a formação de algumas moléculas orgânicas, mas não criaram vida nem resolveram todos os passos"},{"key":"B","text":"Miller e Urey provaram a geração espontânea de organismos nas condições atuais"},{"key":"C","text":"O experimento de Miller e Urey substituiu os estudos de Redi e Pasteur porque todos investigaram a mesma pergunta"}]','{}','A','Oparin e Haldane propuseram a evolução química; Miller e Urey forneceram evidência parcial sobre a formação de moléculas; Redi e Pasteur estudaram outra questão.')
) AS q(slug, position, interaction_type, prompt, alternatives, interaction_data, correct_key, feedback)
ON CONFLICT (slug) DO UPDATE SET
  lesson_id = EXCLUDED.lesson_id, position = EXCLUDED.position, exercise_type = EXCLUDED.exercise_type,
  interaction_type = EXCLUDED.interaction_type, prompt = EXCLUDED.prompt, alternatives = EXCLUDED.alternatives,
  interaction_data = EXCLUDED.interaction_data, correct_key = EXCLUDED.correct_key,
  feedback = EXCLUDED.feedback, editorial_status = EXCLUDED.editorial_status;

COMMIT;
