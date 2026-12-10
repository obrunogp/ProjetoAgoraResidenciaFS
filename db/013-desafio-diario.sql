BEGIN;
CREATE TABLE IF NOT EXISTS agora_daily_challenge_questions(
 id bigserial PRIMARY KEY,subject_slug text NOT NULL,statement text NOT NULL,is_true boolean NOT NULL,
 explanation text NOT NULL,topic text NOT NULL,difficulty text NOT NULL CHECK(difficulty IN ('fácil','média','difícil')),
 is_active boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS agora_daily_challenge_answers(
 user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,challenge_date date NOT NULL,
 question_id bigint NOT NULL REFERENCES agora_daily_challenge_questions(id),question_order smallint NOT NULL,
 answer boolean NOT NULL,is_correct boolean NOT NULL,answered_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,challenge_date,question_id),UNIQUE(user_id,challenge_date,question_order));
CREATE TABLE IF NOT EXISTS agora_daily_challenge_rewards(
 user_id uuid NOT NULL REFERENCES agora_users(id) ON DELETE CASCADE,challenge_date date NOT NULL,
 correct_count smallint NOT NULL,xp_earned smallint NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,challenge_date));
WITH q(statement,is_true,explanation,topic,difficulty) AS (VALUES
('O zero é um número par.',true,'O zero é divisível por 2 sem resto.','Números','fácil'),
('Todo número primo é ímpar.',false,'O número 2 é primo e par.','Números primos','fácil'),
('25% corresponde a um quarto.',true,'25/100 simplifica para 1/4.','Porcentagem','fácil'),
('A área de um retângulo é base vezes altura.',true,'Essa é a fórmula da área retangular.','Geometria','fácil'),
('A soma dos ângulos internos de um triângulo é 180 graus.',true,'Isso vale na geometria euclidiana.','Geometria','fácil'),
('A média de 2, 4 e 6 é 5.',false,'A média é 12/3, portanto 4.','Estatística','fácil'),
('Uma probabilidade pode ser maior que 1.',false,'Probabilidades variam entre 0 e 1.','Probabilidade','fácil'),
('Em uma proporção, o produto dos extremos é igual ao dos meios.',true,'É a propriedade fundamental das proporções.','Proporção','média'),
('Dobrar o raio de um círculo dobra sua área.',false,'A área quadruplica porque depende do raio ao quadrado.','Geometria','média'),
('Velocidade média é distância total dividida pelo tempo total.',true,'Essa é a definição de velocidade escalar média.','Grandezas','fácil'),
('A água pura congela a 0 graus Celsius sob pressão padrão.',true,'Esse é seu ponto de congelamento usual.','Ciências naturais','fácil'),
('Antibióticos eliminam vírus.',false,'Antibióticos agem contra bactérias, não vírus.','Saúde','fácil'),
('A escravidão no Brasil foi abolida em 1888.',true,'A Lei Áurea foi assinada em 13 de maio de 1888.','História do Brasil','fácil'),
('Latitude é medida a partir da linha do Equador.',true,'A latitude varia de 0 a 90 graus norte ou sul.','Cartografia','fácil'),
('Correlação entre variáveis prova causalidade.',false,'Correlação pode existir sem relação causal direta.','Ciências e dados','média')),
subjects(slug) AS (VALUES ('matematica'),('biologia'),('fisica'),('quimica'),('historia'),('geografia'),('filosofia'),('sociologia'),('portugues'),('literatura-artes'),('ingles-espanhol'))
INSERT INTO agora_daily_challenge_questions(subject_slug,statement,is_true,explanation,topic,difficulty)
SELECT s.slug,q.statement,q.is_true,q.explanation,q.topic,q.difficulty FROM subjects s CROSS JOIN q;
COMMIT;
