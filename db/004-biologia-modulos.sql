BEGIN;

CREATE TABLE IF NOT EXISTS agora_track_modules (
  id bigserial PRIMARY KEY,
  track_id bigint NOT NULL REFERENCES agora_subject_tracks(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  position smallint NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(track_id, position)
);

ALTER TABLE agora_lessons
  ADD COLUMN IF NOT EXISTS module_id bigint REFERENCES agora_track_modules(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_agora_track_modules_order ON agora_track_modules(track_id, position);
CREATE INDEX IF NOT EXISTS idx_agora_lessons_module ON agora_lessons(module_id, sequence_no);

INSERT INTO agora_track_modules(track_id,slug,position,title,summary)
SELECT t.id,v.slug,v.position,v.title,v.summary
FROM agora_subject_tracks t
CROSS JOIN (VALUES
  ('origem-da-vida',1,'Origem da vida','Método científico e hipóteses sobre o surgimento da vida.'),
  ('bioquimica',2,'Bioquímica','Moléculas da vida e metabolismo energético.'),
  ('citologia',3,'Citologia','Células, membranas, organelas e divisão celular.'),
  ('histologia-embriologia',4,'Histologia e embriologia','Tecidos e desenvolvimento dos organismos.'),
  ('genetica',5,'Genética','Hereditariedade, grupos sanguíneos e mutações.'),
  ('biotecnologia',6,'Biotecnologia','Aplicações do DNA, saúde, alimentos e bioética.'),
  ('evolucao',7,'Evolução','Seleção natural, evidências evolutivas e formação de espécies.'),
  ('ecologia',8,'Ecologia','Ecossistemas, relações, energia e ciclos da matéria.'),
  ('classificacao-biologica',9,'Classificação biológica','Biodiversidade, classificação e parentesco evolutivo.'),
  ('microbiologia',10,'Microbiologia','Vírus, bactérias, protozoários e fungos.'),
  ('botanica',11,'Botânica','Grupos vegetais, reprodução e fisiologia das plantas.'),
  ('zoologia',12,'Zoologia','Grupos animais, funções e adaptações.'),
  ('fisiologia-saude',13,'Fisiologia e saúde','Corpo humano, imunidade, doenças e prevenção.')
) AS v(slug,position,title,summary)
WHERE t.slug='biologia'
ON CONFLICT(slug) DO UPDATE SET
  track_id=EXCLUDED.track_id, position=EXCLUDED.position, title=EXCLUDED.title,
  summary=EXCLUDED.summary, is_published=true;

UPDATE agora_lessons l
SET module_id=m.id
FROM agora_track_modules m
JOIN agora_subject_tracks t ON t.id=m.track_id
WHERE t.slug='biologia' AND m.slug='ecologia' AND l.slug='biologia-fluxo-de-energia';

UPDATE agora_subject_tracks
SET next_lesson_title='Origem da vida'
WHERE slug='biologia';

COMMIT;
