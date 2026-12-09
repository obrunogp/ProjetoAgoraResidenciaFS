BEGIN;

ALTER TABLE agora_lessons
  ADD COLUMN IF NOT EXISTS review_summary jsonb NOT NULL DEFAULT '{}'::jsonb;

UPDATE agora_lessons
SET review_summary = '{
  "eyebrow": "GUIA DE REVISÃO",
  "intro": "A origem exata da vida ainda é investigada. Avance por um conceito de cada vez e observe o que as evidências permitem concluir.",
  "sections": [
    {"title": "Biogênese", "text": "Biogênese é o princípio de que um ser vivo se origina de outro ser vivo preexistente. Os experimentos de Redi e Pasteur apoiaram esse princípio para os organismos que estudaram.", "takeaway": "A biogênese explica a origem dos organismos observados nos experimentos; não explica, sozinha, como surgiu a primeira vida."},
    {"title": "Abiogênese: geração espontânea", "text": "Historicamente, abiogênese ou geração espontânea era a ideia de que seres vivos poderiam surgir diretamente de matéria sem vida em condições comuns, como a antiga crença de que larvas apareciam da própria carne em decomposição. Redi e Pasteur ajudaram a contestar essa explicação para os casos que investigaram.", "takeaway": "Neste contexto histórico, abiogênese significa geração espontânea. Não confunda essa ideia antiga com as hipóteses modernas sobre a origem química da vida."},
    {"title": "Sopro vital", "text": "Algumas explicações antigas recorriam a um princípio ou “sopro vital” que daria vida à matéria não viva. Essa noção fazia parte de explicações históricas para a geração espontânea, mas não é um mecanismo científico demonstrado nem aceito hoje para explicar o surgimento dos seres vivos.", "takeaway": "O sopro vital é uma ideia histórica, não uma evidência experimental de que a vida apareça espontaneamente."},
    {"title": "Evolução química e panspermia", "text": "A evolução química propõe que moléculas simples passaram por transformações graduais na Terra primitiva, antes dos primeiros sistemas vivos. Oparin e Haldane desenvolveram propostas importantes nessa linha. Já a panspermia sugere que a vida ou seus componentes poderiam ter sido transportados pelo espaço.", "takeaway": "Evolução química propõe etapas anteriores à vida; panspermia sugere um transporte vindo do espaço, mas não explica por si só a origem inicial."},
    {"title": "Redi: de onde vinham as larvas?", "text": "Francesco Redi comparou pedaços de carne em frascos com diferentes condições de acesso das moscas. As larvas apareciam onde as moscas podiam chegar e depositar ovos. A comparação mostrou que, naquele experimento, as larvas não surgiam da carne por geração espontânea.", "takeaway": "Redi estudou larvas na carne e o acesso das moscas. Seu resultado apoiou a biogênese nas condições testadas; não explicou como surgiu a primeira vida."},
    {"title": "Pasteur: o frasco de pescoço de cisne", "text": "Louis Pasteur ferveu caldo nutritivo para eliminar microrganismos que já estivessem nele. O pescoço curvo deixava o ar passar, mas retinha poeira e partículas com microrganismos. Enquanto o caldo não era contaminado, não havia crescimento; quando partículas alcançavam o caldo, microrganismos podiam crescer.", "takeaway": "O ar entrava no frasco de Pasteur; partículas contaminantes ficavam retidas. O experimento investigou microrganismos no caldo, não a origem da primeira vida."},
    {"title": "Miller e Urey: moléculas antes da vida", "text": "Em 1953, Miller, orientado por Urey, simulou algumas condições propostas para a Terra primitiva e usou descargas elétricas como fonte de energia. O experimento produziu moléculas orgânicas, incluindo aminoácidos. Não produziu células nem vida e não reproduziu todos os passos da origem da vida.", "takeaway": "Redi e Pasteur investigaram a origem de organismos observados. Miller e Urey investigaram a formação de moléculas orgânicas sem seres vivos, nas condições simuladas."}
  ],
  "reminder": "Ao resolver as questões, identifique o que foi testado, a evidência observada e o limite da conclusão."
}'::jsonb
WHERE slug = 'biologia-origem-da-vida-introducao';

COMMIT;
