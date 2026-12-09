BEGIN;

WITH phase_assignments AS (
  SELECT e.id,
         CASE WHEN e.position <= 5 THEN 1 WHEN e.position <= 10 THEN 2 ELSE 3 END AS phase_no,
         CASE
           WHEN l.slug = 'biologia-origem-da-vida-redi-pasteur' THEN
             CASE WHEN e.position <= 5 THEN 'Experimento de Redi'
                  WHEN e.position <= 10 THEN 'Experimento de Pasteur'
                  ELSE 'Conclusões e revisão' END
           WHEN l.slug = 'biologia-origem-da-vida-miller-urey' THEN
             CASE WHEN e.position <= 5 THEN 'O modelo experimental'
                  WHEN e.position <= 10 THEN 'Resultados e evidências'
                  ELSE 'Interpretação e limites' END
         END AS phase_title
  FROM agora_exercises e
  JOIN agora_lessons l ON l.id = e.lesson_id
  WHERE l.slug IN (
    'biologia-origem-da-vida-redi-pasteur',
    'biologia-origem-da-vida-miller-urey'
  )
)
UPDATE agora_exercises e
SET interaction_data = jsonb_set(
  jsonb_set(e.interaction_data, '{phaseNo}', to_jsonb(p.phase_no), true),
  '{phaseTitle}', to_jsonb(p.phase_title), true
)
FROM phase_assignments p
WHERE e.id = p.id;

COMMIT;
