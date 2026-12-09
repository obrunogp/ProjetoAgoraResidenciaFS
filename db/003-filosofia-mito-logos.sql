BEGIN;

ALTER TABLE agora_exercises
  ADD COLUMN IF NOT EXISTS interaction_type text NOT NULL DEFAULT 'multiple_choice';
ALTER TABLE agora_exercises
  ADD COLUMN IF NOT EXISTS interaction_data jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE agora_exercise_attempts
  ADD COLUMN IF NOT EXISTS response_data jsonb NOT NULL DEFAULT '{}'::jsonb;

DO $migration$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'agora_exercises_interaction_type_check') THEN
    ALTER TABLE agora_exercises ADD CONSTRAINT agora_exercises_interaction_type_check
      CHECK (interaction_type IN ('multiple_choice','word_bank','image_choice','matching'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'agora_exercises_interaction_data_check') THEN
    ALTER TABLE agora_exercises ADD CONSTRAINT agora_exercises_interaction_data_check
      CHECK (jsonb_typeof(interaction_data) = 'object');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'agora_exercise_attempts_response_data_check') THEN
    ALTER TABLE agora_exercise_attempts ADD CONSTRAINT agora_exercise_attempts_response_data_check
      CHECK (jsonb_typeof(response_data) = 'object');
  END IF;
END
$migration$;

UPDATE agora_lessons SET
  title = 'Do mito ao logos',
  summary = 'Por que os primeiros filósofos passaram a buscar explicações racionais para o mundo?',
  explanation_md = $$Mitos são narrativas tradicionais que ajudam a explicar o mundo e expressam valores de uma cultura. Na Grécia Antiga, alguns pensadores passaram a investigar a natureza e a defender explicações apoiadas em observação, argumentos e debate.

Essa mudança é frequentemente apresentada como passagem do **mythos** ao **logos**. Ela foi gradual: o surgimento da investigação racional não fez os mitos desaparecerem de imediato.

**Na questão:** observe se a explicação recorre a uma narrativa tradicional ou se apresenta razões que podem ser examinadas.$$,
  objectives = '["Distinguir narrativas míticas e explicações racionais","Compreender o sentido de logos","Reconhecer que a mudança foi gradual"]'::jsonb,
  estimated_minutes = 10
WHERE slug = 'filosofia-do-mito-a-razao';

INSERT INTO agora_exercises(lesson_id,slug,position,exercise_type,interaction_type,prompt,alternatives,interaction_data,correct_key,feedback,editorial_status)
VALUES
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-socrates',1,'original','multiple_choice','Na Grécia Antiga, muitos mitos explicavam a origem do mundo e fenômenos da natureza por meio de:','[{"key":"A","text":"Narrativas envolvendo deuses e forças divinas"},{"key":"B","text":"Experimentos em laboratório"},{"key":"C","text":"Leis escritas por filósofos"}]'::jsonb,'{}'::jsonb,'A','Mitos são narrativas tradicionais que frequentemente envolvem deuses, heróis e forças divinas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-02',2,'original','word_bank','A busca por explicações apoiadas na razão e na argumentação ficou associada à ideia de _____.','[{"key":"A","text":"mito"},{"key":"B","text":"logos"},{"key":"C","text":"oráculo"}]'::jsonb,'{}'::jsonb,'B','Logos se relaciona a discurso, razão e explicação argumentada.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-03',3,'original','image_choice','Qual cena representa melhor uma investigação baseada no logos?','[{"key":"A","text":"Uma divindade lança raios para explicar uma tempestade","icon":"⚡"},{"key":"B","text":"Uma pessoa observa a chuva e procura entender suas causas","icon":"🌧️"}]'::jsonb,'{}'::jsonb,'B','Observar e investigar as causas de um fenômeno aproxima a cena do logos.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-04',4,'original','matching','Combine cada termo com seu significado.','[]'::jsonb,'{"pairs":[{"left":"Mito (mythos)","right":"Narrativa tradicional que ajuda a explicar o mundo"},{"left":"Logos","right":"Investigação e explicação racional"}]}'::jsonb,'A','O mito é uma narrativa tradicional; o logos busca explicações racionais que podem ser debatidas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-05',5,'original','multiple_choice','O que melhor caracteriza uma explicação pelo logos?','[{"key":"A","text":"Apresenta razões que podem ser discutidas"},{"key":"B","text":"Não pode ser questionada"},{"key":"C","text":"Depende sempre da ação de um deus"}]'::jsonb,'{}'::jsonb,'A','Uma explicação pelo logos apresenta razões que podem ser examinadas e debatidas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-06',6,'original','word_bank','Uma pessoa observa a natureza e compara possíveis causas de um fenômeno. Sua atitude está mais próxima do _____.','[{"key":"A","text":"logos"},{"key":"B","text":"mito"},{"key":"C","text":"destino"}]'::jsonb,'{}'::jsonb,'A','Observação e comparação de causas indicam investigação racional.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-07',7,'original','multiple_choice','Qual explicação sobre o trovão está mais próxima do logos?','[{"key":"A","text":"É a manifestação da ira de uma divindade"},{"key":"B","text":"É um fenômeno natural que pode ser investigado e explicado"},{"key":"C","text":"Acontece porque alguém contou uma história sobre ele"}]'::jsonb,'{}'::jsonb,'B','A alternativa propõe investigar o fenômeno como parte da natureza.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-08',8,'original','matching','Combine cada exemplo com o tipo de explicação.','[]'::jsonb,'{"pairs":[{"left":"Uma narrativa atribui a criação do mundo a deuses","right":"Mito"},{"left":"Uma pessoa investiga as causas de um eclipse","right":"Logos"}]}'::jsonb,'A','A narrativa divina é mítica; investigar as causas do eclipse é uma atitude racional.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-09',9,'original','multiple_choice','Quando explicações racionais começaram a ganhar espaço, o que aconteceu com os mitos?','[{"key":"A","text":"Todos desapareceram imediatamente"},{"key":"B","text":"Continuaram existindo, enquanto novas formas de investigar o mundo também se desenvolviam"},{"key":"C","text":"Foram transformados em leis científicas"}]'::jsonb,'{}'::jsonb,'B','A mudança foi gradual e não significou o desaparecimento imediato dos mitos.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-10',10,'original','multiple_choice','Qual afirmação sobre os mitos deve ser evitada?','[{"key":"A","text":"Podem expressar valores e visões de mundo"},{"key":"B","text":"São narrativas importantes para compreender uma cultura"},{"key":"C","text":"São apenas mentiras inventadas de propósito"}]'::jsonb,'{}'::jsonb,'C','Mitos não são simplesmente mentiras: também carregam sentidos culturais e simbólicos.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-11',11,'original','multiple_choice','Uma comunidade conta que uma divindade provocou uma seca. Outra pessoa observa o clima e investiga a falta de chuvas. Qual atitude descreve melhor a segunda pessoa?','[{"key":"A","text":"Busca uma explicação investigável para o fenômeno"},{"key":"B","text":"Repete a narrativa sem examiná-la"},{"key":"C","text":"Afirma que a seca não pode ser compreendida"}]'::jsonb,'{}'::jsonb,'A','A personagem procura causas que possam ser observadas e investigadas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-12',12,'original','multiple_choice','A passagem do mythos ao logos pode ser entendida como:','[{"key":"A","text":"Uma mudança gradual nas formas de explicar e investigar o mundo"},{"key":"B","text":"Uma proibição imediata de todas as narrativas míticas"},{"key":"C","text":"A substituição da filosofia pela religião"}]'::jsonb,'{}'::jsonb,'A','A investigação racional ganhou espaço gradualmente, sem apagar de imediato as narrativas míticas.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-13',13,'original','word_bank','Uma explicação racional pode ser questionada e debatida porque apresenta _____.','[{"key":"A","text":"argumentos"},{"key":"B","text":"segredos divinos"},{"key":"C","text":"respostas impossíveis de verificar"}]'::jsonb,'{}'::jsonb,'A','Argumentos apresentam razões que outras pessoas podem examinar e discutir.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-14',14,'original','matching','Revise: combine cada situação com o tipo de explicação mais próximo.','[]'::jsonb,'{"pairs":[{"left":"A tempestade ocorreu pela vontade de um deus","right":"Mito"},{"left":"Vamos observar a tempestade e comparar suas causas possíveis","right":"Logos"}]}'::jsonb,'A','A primeira explicação recorre a uma divindade; a segunda investiga possíveis causas naturais.','draft'),
((SELECT id FROM agora_lessons WHERE slug='filosofia-do-mito-a-razao'),'ex-filosofia-mito-15',15,'original','multiple_choice','Uma pessoa pergunta quais causas naturais poderiam produzir um fenômeno e apresenta razões para defender sua resposta. Qual ideia aparece com mais força?','[{"key":"A","text":"A investigação racional associada ao logos"},{"key":"B","text":"A aceitação de uma narrativa sem questionamento"},{"key":"C","text":"A ideia de que fenômenos naturais não podem ser estudados"}]'::jsonb,'{}'::jsonb,'A','Investigar causas e apresentar razões são características da busca racional associada ao logos.','draft')
ON CONFLICT(slug) DO UPDATE SET
  lesson_id=EXCLUDED.lesson_id, position=EXCLUDED.position, exercise_type=EXCLUDED.exercise_type,
  interaction_type=EXCLUDED.interaction_type, prompt=EXCLUDED.prompt, alternatives=EXCLUDED.alternatives,
  interaction_data=EXCLUDED.interaction_data, correct_key=EXCLUDED.correct_key,
  feedback=EXCLUDED.feedback, editorial_status=EXCLUDED.editorial_status;

COMMIT;
