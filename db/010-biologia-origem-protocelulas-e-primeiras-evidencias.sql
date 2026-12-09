BEGIN;

WITH biology AS (
  SELECT id FROM agora_subject_tracks WHERE slug = 'biologia'
), origin_module AS (
  SELECT m.id FROM agora_track_modules m JOIN biology t ON t.id = m.track_id
  WHERE m.slug = 'origem-da-vida'
), lesson AS (
  INSERT INTO agora_lessons(
    track_id, module_id, slug, sequence_no, title, summary, explanation_md,
    objectives, estimated_minutes, is_published
  )
  SELECT t.id, m.id, 'biologia-origem-protocelulas', 5,
    'Protocélulas: fronteiras antes das células',
    'Investigue como moléculas organizadas em compartimentos podem ter sido um passo importante antes das primeiras células.',
    $$Depois que moléculas orgânicas puderam se formar, ainda faltavam muitos passos para a vida. Uma hipótese investigada é que moléculas se organizaram em **compartimentos**, separando um meio interno do ambiente. Essa organização poderia favorecer reações químicas e a interação entre moléculas.

Em água, algumas moléculas com uma parte que interage com água e outra que a evita podem formar vesículas. Estruturas desse tipo ajudam a pensar em possíveis modelos de **protocélulas**: sistemas simples que apresentam algumas características importantes para a vida, mas não são células vivas completas.

Coacervados e vesículas são modelos estudados para investigar a organização de moléculas. Encontrar ou produzir essas estruturas não significa criar vida: uma célula viva também precisa de processos coordenados, manutenção e formas de armazenar e transmitir informação.

Uma questão em aberto é como sistemas químicos anteriores à vida passaram a se copiar com variações herdáveis. Uma hipótese conhecida como **mundo de RNA** propõe que moléculas de RNA poderiam ter desempenhado tanto funções de armazenamento de informação quanto funções catalíticas. É uma hipótese científica em investigação, não uma sequência histórica já observada diretamente.

Miller e Urey demonstraram a formação de algumas moléculas orgânicas em condições simuladas, mas não produziram protocélulas vivas. Ao interpretar modelos sobre a origem da vida, diferencie moléculas orgânicas, compartimentos e sistemas vivos, e não atribua ao experimento mais do que ele mostrou.$$,
    '["Distinguir moléculas orgânicas, compartimentos e células vivas","Reconhecer protocélulas como modelos de investigação","Compreender a função possível de membranas e compartimentos","Identificar a hipótese do mundo de RNA e seus limites"]'::jsonb,
    15, true
  FROM biology t CROSS JOIN origin_module m
  ON CONFLICT (slug) DO UPDATE SET
    track_id=EXCLUDED.track_id, module_id=EXCLUDED.module_id,
    sequence_no=EXCLUDED.sequence_no, title=EXCLUDED.title,
    summary=EXCLUDED.summary, explanation_md=EXCLUDED.explanation_md,
    objectives=EXCLUDED.objectives, estimated_minutes=EXCLUDED.estimated_minutes,
    is_published=true
  RETURNING id
)
INSERT INTO agora_exercises(
  lesson_id, slug, position, exercise_type, interaction_type, prompt,
  alternatives, interaction_data, correct_key, feedback, editorial_status
)
SELECT lesson.id, q.slug, q.position, 'original', 'multiple_choice', q.prompt,
       q.alternatives::jsonb,
       jsonb_build_object('phaseNo',q.phase_no,'phaseTitle',q.phase_title),
       q.correct_key, q.feedback, 'approved'
FROM lesson
CROSS JOIN (VALUES
  ('ex-bio-protocel-01',1,1,'Compartimentos e modelos','Depois da formação de moléculas orgânicas, qual desafio ainda precisava ser explicado para a origem da vida?','[{"key":"A","text":"Como moléculas poderiam se organizar em sistemas com características de vida"},{"key":"B","text":"Como os organismos atuais poderiam surgir de carne exposta"},{"key":"C","text":"Como produzir oxigênio usando animais"}]','A','A formação de moléculas é uma etapa possível, mas ainda é preciso explicar a organização em sistemas vivos.'),
  ('ex-bio-protocel-02',2,1,'Compartimentos e modelos','Uma protocélula é melhor descrita como:','[{"key":"A","text":"Um modelo de sistema simples com algumas características celulares, sem ser necessariamente uma célula viva completa"},{"key":"B","text":"Uma bactéria moderna observada em laboratório"},{"key":"C","text":"Uma molécula orgânica isolada, como um aminoácido"}]','A','Protocélulas são modelos de possíveis etapas anteriores às células; o termo não significa uma célula viva comprovada.'),
  ('ex-bio-protocel-03',3,1,'Compartimentos e modelos','Qual poderia ser uma vantagem de moléculas ficarem reunidas em um compartimento?','[{"key":"A","text":"Favorecer interações e reações entre moléculas próximas"},{"key":"B","text":"Impedir para sempre qualquer reação química"},{"key":"C","text":"Transformar automaticamente o compartimento em organismo vivo"}]','A','Um compartimento pode concentrar moléculas e favorecer interações, mas isso sozinho não cria vida.'),
  ('ex-bio-protocel-04',4,1,'Compartimentos e modelos','Em água, certas moléculas podem se organizar formando pequenas vesículas. O que essas estruturas ajudam a investigar?','[{"key":"A","text":"Como compartimentos semelhantes a membranas poderiam se formar"},{"key":"B","text":"Como uma célula completa surgiu espontaneamente no experimento de Miller e Urey"},{"key":"C","text":"Como as moscas depositam ovos na carne"}]','A','Vesículas são modelos úteis para estudar a formação de compartimentos em meio aquoso.'),
  ('ex-bio-protocel-05',5,1,'Compartimentos e modelos','Por que um compartimento é relevante em hipóteses sobre a origem da vida?','[{"key":"A","text":"Ele pode separar um meio interno do ambiente e reunir moléculas"},{"key":"B","text":"Ele prova que a primeira célula já tinha órgãos complexos"},{"key":"C","text":"Ele impede que moléculas interajam entre si"}]','A','Compartimentos podem criar um ambiente interno onde moléculas interajam.'),
  ('ex-bio-protocel-06',6,2,'Membranas e informação','O que diferencia uma protocélula de uma molécula orgânica isolada?','[{"key":"A","text":"A protocélula é um modelo de organização de várias moléculas em um compartimento"},{"key":"B","text":"A molécula isolada sempre se reproduz, mas a protocélula nunca contém moléculas"},{"key":"C","text":"Não existe diferença; os termos significam exatamente a mesma coisa"}]','A','Uma protocélula representa organização e compartimentalização, enquanto uma molécula é uma unidade química individual.'),
  ('ex-bio-protocel-07',7,2,'Membranas e informação','O que são coacervados em estudos sobre a origem da vida?','[{"key":"A","text":"Agregados de moléculas que servem como modelos de compartimentalização"},{"key":"B","text":"Fósseis de bactérias encontrados em rochas"},{"key":"C","text":"Células atuais que realizam fotossíntese"}]','A','Coacervados são modelos de agregados moleculares; não são considerados células vivas por si mesmos.'),
  ('ex-bio-protocel-08',8,2,'Membranas e informação','Um pesquisador produz vesículas em laboratório. Qual conclusão é adequada?','[{"key":"A","text":"O resultado mostra que compartimentos podem se formar nas condições testadas, mas não prova a criação de vida"},{"key":"B","text":"O resultado prova todos os passos da origem da vida"},{"key":"C","text":"O resultado demonstra que as vesículas são organismos completos"}]','A','A conclusão deve se limitar ao que foi observado: formação de vesículas no modelo experimental.'),
  ('ex-bio-protocel-09',9,2,'Membranas e informação','Uma célula viva precisa de processos coordenados. Qual característica é essencial para que informações biológicas persistam entre gerações?','[{"key":"A","text":"Armazenamento e transmissão de informação com possibilidade de cópia"},{"key":"B","text":"Apenas uma forma esférica"},{"key":"C","text":"Uma cor específica visível a olho nu"}]','A','A continuidade da informação hereditária é uma característica importante dos sistemas vivos.'),
  ('ex-bio-protocel-10',10,2,'Membranas e informação','A hipótese do mundo de RNA sugere que o RNA antigo poderia:','[{"key":"A","text":"Armazenar informação e também participar de reações químicas"},{"key":"B","text":"Formar rochas sem qualquer interação molecular"},{"key":"C","text":"Substituir a água e todas as demais moléculas da célula"}]','A','A hipótese considera que o RNA poderia desempenhar funções de informação e catálise.'),
  ('ex-bio-protocel-11',11,3,'Da química aos primeiros sistemas','Por que a hipótese do mundo de RNA é considerada uma hipótese, e não um fato observado diretamente sobre a Terra primitiva?','[{"key":"A","text":"Porque é uma explicação científica investigada a partir de evidências indiretas e experimentos"},{"key":"B","text":"Porque o RNA não existe em seres vivos atuais"},{"key":"C","text":"Porque ela afirma que as primeiras células eram animais"}]','A','Não observamos diretamente a origem da vida antiga; hipóteses são avaliadas com evidências e experimentos.'),
  ('ex-bio-protocel-12',12,3,'Da química aos primeiros sistemas','Qual afirmação compara corretamente o experimento de Miller e Urey com modelos de protocélulas?','[{"key":"A","text":"Miller e Urey obtiveram moléculas orgânicas; modelos de protocélulas investigam como moléculas poderiam se organizar em compartimentos"},{"key":"B","text":"Miller e Urey produziram células, enquanto protocélulas são apenas aminoácidos"},{"key":"C","text":"Os dois estudos reproduziram integralmente a primeira forma de vida"}]','A','São etapas e perguntas diferentes: formação de moléculas e possível organização em compartimentos.'),
  ('ex-bio-protocel-13',13,3,'Da química aos primeiros sistemas','Qual resultado, sozinho, não seria suficiente para afirmar que um sistema é vivo?','[{"key":"A","text":"A presença de moléculas orgânicas dentro de uma vesícula"},{"key":"B","text":"A observação de processos integrados de manutenção e transmissão de informação"},{"key":"C","text":"Evidências de reprodução com hereditariedade e variação"}]','A','Moléculas orgânicas e compartimentos são importantes, mas não bastam isoladamente para caracterizar um sistema vivo.'),
  ('ex-bio-protocel-14',14,3,'Da química aos primeiros sistemas','Qual sequência representa melhor uma hipótese geral, sem afirmar que todos os passos já foram comprovados?','[{"key":"A","text":"Moléculas orgânicas, possível organização em compartimentos e sistemas capazes de manter e transmitir informação"},{"key":"B","text":"Organismos complexos, depois moléculas simples e por fim a Terra primitiva"},{"key":"C","text":"Aminoácidos, imediatamente animais e plantas"}]','A','A hipótese envolve etapas de organização química; os detalhes e a sequência exata ainda são investigados.'),
  ('ex-bio-protocel-15',15,3,'Da química aos primeiros sistemas','Uma experiência forma coacervados, mas eles não apresentam reprodução com hereditariedade. O que se pode concluir?','[{"key":"A","text":"O modelo ajuda a estudar compartimentalização, mas não demonstra por si só a formação de vida"},{"key":"B","text":"A origem da vida foi totalmente reproduzida"},{"key":"C","text":"A biogênese foi refutada para todos os organismos atuais"}]','A','O modelo informa sobre uma possível etapa de organização, sem provar todos os requisitos de um sistema vivo.')
) AS q(slug,position,phase_no,phase_title,prompt,alternatives,correct_key,feedback)
ON CONFLICT (slug) DO UPDATE SET
  lesson_id=EXCLUDED.lesson_id, position=EXCLUDED.position,
  exercise_type=EXCLUDED.exercise_type, interaction_type=EXCLUDED.interaction_type,
  prompt=EXCLUDED.prompt, alternatives=EXCLUDED.alternatives,
  interaction_data=EXCLUDED.interaction_data, correct_key=EXCLUDED.correct_key,
  feedback=EXCLUDED.feedback, editorial_status=EXCLUDED.editorial_status;

WITH biology AS (
  SELECT id FROM agora_subject_tracks WHERE slug = 'biologia'
), origin_module AS (
  SELECT m.id FROM agora_track_modules m JOIN biology t ON t.id = m.track_id
  WHERE m.slug = 'origem-da-vida'
), lesson AS (
  INSERT INTO agora_lessons(
    track_id, module_id, slug, sequence_no, title, summary, explanation_md,
    objectives, estimated_minutes, is_published
  )
  SELECT t.id, m.id, 'biologia-origem-primeiras-evidencias', 6,
    'Primeiras formas de vida: evidências e transformações',
    'Conheça evidências de vida muito antiga, os primeiros organismos conhecidos e as mudanças associadas à fotossíntese.',
    $$A origem exata da vida continua sendo investigada. As rochas preservam evidências de organismos antigos, embora nem sempre seja simples interpretar sinais muito antigos. Entre essas evidências estão estruturas fósseis e **estromatólitos**, estruturas em camadas associadas à atividade de comunidades microbianas.

As formas de vida mais antigas conhecidas eram microscópicas e simples quando comparadas aos organismos atuais. Evidências muito antigas apontam para vida microbiana há mais de 3 bilhões de anos. A datação e a interpretação de alguns registros antigos continuam sendo estudadas, por isso datas e conclusões devem ser tratadas com cuidado.

Na Terra primitiva, a atmosfera tinha muito menos oxigênio livre do que hoje. Os primeiros organismos não dependiam de oxigênio como muitos seres atuais. Mais tarde, organismos fotossintetizantes, incluindo ancestrais de cianobactérias, liberaram oxigênio. Ao longo de muito tempo, esse oxigênio se acumulou nos oceanos e na atmosfera, alterando as condições do planeta.

Essas mudanças não aconteceram de uma só vez. A fotossíntese oxigênica mudou os ambientes e possibilitou novas formas de metabolismo e vida, mas não significa que o oxigênio apareceu imediatamente em grande quantidade. Estromatólitos atuais podem ser formados por comunidades microbianas e ajudam a interpretar registros antigos, sem serem fósseis vivos idênticos às comunidades do passado.

Use as evidências para reconstruir a história da vida, distinguindo o que foi observado nas rochas, o que é inferido e o que permanece em investigação. A existência de vida antiga é sustentada por evidências; o caminho exato desde a química prebiótica até os primeiros organismos ainda não foi observado diretamente.$$,
    '["Reconhecer estromatólitos como estruturas associadas a comunidades microbianas","Relacionar fósseis e rochas à investigação da vida antiga","Descrever o papel da fotossíntese oxigênica na transformação da atmosfera","Distinguir evidência, inferência e questões ainda abertas"]'::jsonb,
    15, true
  FROM biology t CROSS JOIN origin_module m
  ON CONFLICT (slug) DO UPDATE SET
    track_id=EXCLUDED.track_id, module_id=EXCLUDED.module_id,
    sequence_no=EXCLUDED.sequence_no, title=EXCLUDED.title,
    summary=EXCLUDED.summary, explanation_md=EXCLUDED.explanation_md,
    objectives=EXCLUDED.objectives, estimated_minutes=EXCLUDED.estimated_minutes,
    is_published=true
  RETURNING id
)
INSERT INTO agora_exercises(
  lesson_id, slug, position, exercise_type, interaction_type, prompt,
  alternatives, interaction_data, correct_key, feedback, editorial_status
)
SELECT lesson.id, q.slug, q.position, 'original', 'multiple_choice', q.prompt,
       q.alternatives::jsonb,
       jsonb_build_object('phaseNo',q.phase_no,'phaseTitle',q.phase_title),
       q.correct_key, q.feedback, 'approved'
FROM lesson
CROSS JOIN (VALUES
  ('ex-bio-evidencias-01',1,1,'Vestígios da vida antiga','O que os cientistas estudam para investigar formas de vida muito antigas?','[{"key":"A","text":"Rochas, fósseis e estruturas preservadas"},{"key":"B","text":"Apenas relatos sem evidências materiais"},{"key":"C","text":"Somente organismos que vivem hoje"}]','A','Registros em rochas e fósseis fornecem evidências para reconstruir a história da vida.'),
  ('ex-bio-evidencias-02',2,1,'Vestígios da vida antiga','Estromatólitos são estruturas em camadas associadas principalmente à atividade de:','[{"key":"A","text":"Comunidades microbianas"},{"key":"B","text":"Grandes mamíferos terrestres"},{"key":"C","text":"Plantas com flores modernas"}]','A','Estromatólitos são estruturas ligadas à atividade de comunidades microbianas, especialmente em ambientes aquáticos.'),
  ('ex-bio-evidencias-03',3,1,'Vestígios da vida antiga','Que tipo de organismo aparece entre as evidências das formas de vida mais antigas conhecidas?','[{"key":"A","text":"Organismos microscópicos"},{"key":"B","text":"Dinossauros"},{"key":"C","text":"Árvores com flores"}]','A','As evidências mais antigas conhecidas estão associadas a formas de vida microbianas.'),
  ('ex-bio-evidencias-04',4,1,'Vestígios da vida antiga','Por que a interpretação de alguns registros muito antigos exige cuidado?','[{"key":"A","text":"Porque sinais preservados podem ser difíceis de interpretar e datar"},{"key":"B","text":"Porque rochas nunca preservam evidências"},{"key":"C","text":"Porque organismos antigos deixaram fotografias completas"}]','A','A preservação e a interpretação de sinais muito antigos envolvem incertezas e são continuamente estudadas.'),
  ('ex-bio-evidencias-05',5,1,'Vestígios da vida antiga','Qual alternativa diferencia observação e inferência ao estudar uma rocha antiga?','[{"key":"A","text":"A estrutura em camadas pode ser observada; sua relação com microrganismos é interpretada com base em evidências"},{"key":"B","text":"A idade da rocha é sempre observada a olho nu sem medições"},{"key":"C","text":"Toda interpretação é uma observação direta"}]','A','A estrutura pode ser observada; explicar como ela se formou envolve inferências apoiadas por evidências.'),
  ('ex-bio-evidencias-06',6,2,'Oxigênio e fotossíntese','Como era a quantidade de oxigênio livre na atmosfera primitiva em comparação com a atual?','[{"key":"A","text":"Era muito menor"},{"key":"B","text":"Era sempre igual à atual"},{"key":"C","text":"Era maior que a atual durante toda a história da Terra"}]','A','A atmosfera primitiva tinha pouco oxigênio livre em comparação com a atmosfera atual.'),
  ('ex-bio-evidencias-07',7,2,'Oxigênio e fotossíntese','O que a fotossíntese oxigênica libera como produto?','[{"key":"A","text":"Oxigênio"},{"key":"B","text":"Nitrogênio puro"},{"key":"C","text":"Metano como único produto"}]','A','A fotossíntese oxigênica libera oxigênio, que passou a influenciar os ambientes da Terra.'),
  ('ex-bio-evidencias-08',8,2,'Oxigênio e fotossíntese','Que organismos antigos são associados ao aumento de oxigênio produzido por fotossíntese?','[{"key":"A","text":"Ancestrais de cianobactérias"},{"key":"B","text":"Dinossauros herbívoros"},{"key":"C","text":"Fungos com flores"}]','A','Cianobactérias e seus ancestrais realizam fotossíntese oxigênica e contribuíram para a liberação de oxigênio.'),
  ('ex-bio-evidencias-09',9,2,'Oxigênio e fotossíntese','O que aconteceu com o oxigênio liberado por organismos fotossintetizantes ao longo do tempo?','[{"key":"A","text":"Parte se acumulou nos oceanos e, posteriormente, na atmosfera"},{"key":"B","text":"Todo o oxigênio desapareceu sem afetar o planeta"},{"key":"C","text":"Ele se transformou imediatamente em animais"}]','A','O oxigênio acumulou-se gradualmente nos ambientes, transformando as condições da Terra.'),
  ('ex-bio-evidencias-10',10,2,'Oxigênio e fotossíntese','Por que o aumento do oxigênio atmosférico foi uma transformação importante?','[{"key":"A","text":"Mudou as condições ambientais e favoreceu novas possibilidades de metabolismo"},{"key":"B","text":"Fez todos os organismos antigos desaparecerem de uma só vez"},{"key":"C","text":"Criou células completas instantaneamente"}]','A','A oxigenação mudou os ambientes e abriu possibilidades para formas de metabolismo que utilizam oxigênio.'),
  ('ex-bio-evidencias-11',11,3,'Revisão e interpretação','Uma afirmação diz que os primeiros organismos dependiam do oxigênio atmosférico atual. Qual avaliação é adequada?','[{"key":"A","text":"É inadequada: a atmosfera primitiva tinha pouco oxigênio livre, e muitos organismos antigos não dependiam dele"},{"key":"B","text":"É correta porque a atmosfera sempre teve a mesma composição"},{"key":"C","text":"É correta porque todo ser vivo precisa respirar oxigênio"}]','A','A atmosfera mudou ao longo do tempo; nem todos os organismos utilizam oxigênio.'),
  ('ex-bio-evidencias-12',12,3,'Revisão e interpretação','Como estromatólitos atuais ajudam a estudar a vida antiga?','[{"key":"A","text":"Servem como comparação para entender estruturas associadas a comunidades microbianas preservadas em rochas"},{"key":"B","text":"São exatamente os mesmos indivíduos que viveram há bilhões de anos"},{"key":"C","text":"Provam que todos os primeiros seres vivos eram animais"}]','A','Comunidades atuais ajudam a interpretar estruturas antigas, mas não são os mesmos organismos individuais do passado.'),
  ('ex-bio-evidencias-13',13,3,'Revisão e interpretação','Qual sequência representa uma mudança geral associada à história da vida na Terra?','[{"key":"A","text":"Vida microbiana antiga, fotossíntese oxigênica e aumento gradual do oxigênio ambiental"},{"key":"B","text":"Animais complexos, depois formação da Terra e por fim microrganismos"},{"key":"C","text":"Oxigênio atmosférico atual antes de qualquer forma de vida"}]','A','A sequência geral liga vida microbiana antiga ao surgimento da fotossíntese oxigênica e à oxigenação gradual.'),
  ('ex-bio-evidencias-14',14,3,'Revisão e interpretação','Uma equipe encontra uma estrutura antiga em camadas e propõe que microrganismos participaram de sua formação. Essa proposta é:','[{"key":"A","text":"Uma interpretação que deve ser comparada com outras evidências"},{"key":"B","text":"Uma observação direta de todos os organismos que a formaram"},{"key":"C","text":"Uma prova de que a vida surgiu naquele exato local"}]','A','Uma interpretação científica precisa ser sustentada por evidências e pode ser revisada.'),
  ('ex-bio-evidencias-15',15,3,'Revisão e interpretação','O que os registros de vida antiga permitem afirmar com mais segurança?','[{"key":"A","text":"Havia vida microbiana antiga, embora o caminho exato desde a química até os primeiros organismos ainda seja investigado"},{"key":"B","text":"O processo completo da primeira origem da vida foi observado diretamente"},{"key":"C","text":"A atmosfera e os seres vivos nunca mudaram"}]','A','As evidências sustentam a existência de vida antiga, mas não registram diretamente todos os passos de sua origem.')
) AS q(slug,position,phase_no,phase_title,prompt,alternatives,correct_key,feedback)
ON CONFLICT (slug) DO UPDATE SET
  lesson_id=EXCLUDED.lesson_id, position=EXCLUDED.position,
  exercise_type=EXCLUDED.exercise_type, interaction_type=EXCLUDED.interaction_type,
  prompt=EXCLUDED.prompt, alternatives=EXCLUDED.alternatives,
  interaction_data=EXCLUDED.interaction_data, correct_key=EXCLUDED.correct_key,
  feedback=EXCLUDED.feedback, editorial_status=EXCLUDED.editorial_status;

COMMIT;
