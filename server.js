import 'dotenv/config';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { access } from 'node:fs/promises';
import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const scrypt = promisify(scryptCallback);
const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const environment = process.env.NODE_ENV || 'development';
const databaseUrl = process.env.DATABASE_URL;
const sessionSecret = process.env.SESSION_SECRET;
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl, max: 10 }) : null;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp'
};

function send(res, status, data, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers });
  res.end(JSON.stringify(data));
}

function cookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function makeSession(userId) {
  const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 14 })).toString('base64url');
  const signature = createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function readSession(req) {
  const token = (req.headers.cookie || '').split(';').map(v => v.trim()).find(v => v.startsWith('agora_session='))?.slice('agora_session='.length);
  if (!token || !sessionSecret) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = createHmac('sha256', sessionSecret).update(payload).digest();
  let actual;
  try { actual = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data.sub : null;
  } catch { return null; }
}

async function bodyJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 32_000) throw new Error('Corpo da requisição muito grande.');
  }
  return raw ? JSON.parse(raw) : {};
}

function requireDatabase(res) {
  if (!pool) {
    send(res, 503, { error: 'Configure DATABASE_URL no arquivo .env para conectar o PostgreSQL.' });
    return false;
  }
  return true;
}

async function requireUser(req, res) {
  const userId = readSession(req);
  if (!userId) {
    send(res, 401, { error: 'Entre na sua conta para continuar.' });
    return null;
  }
  const result = await pool.query('SELECT id, email, display_name, role FROM agora_users WHERE id = $1 AND is_active = true', [userId]);
  if (!result.rowCount) {
    send(res, 401, { error: 'Sessão inválida. Entre novamente.' });
    return null;
  }
  return result.rows[0];
}

function validEmail(email) {
  return typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${Buffer.from(derived).toString('hex')}`;
}

async function verifyPassword(password, encoded) {
  const [algorithm, saltHex, hashHex] = (encoded || '').split('$');
  if (algorithm !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = Buffer.from(await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function handleApi(req, res, url) {
  if (url.pathname === '/api/health' && req.method === 'GET') {
    if (!requireDatabase(res)) return;
    try {
      const result = await pool.query('SELECT current_database() AS database, now() AS checked_at');
      return send(res, 200, { status: 'ok', ...result.rows[0] });
    } catch (error) {
      return send(res, 503, { status: 'unavailable', error: 'Não foi possível acessar o PostgreSQL. Confira DATABASE_URL e se as migrações foram aplicadas.' });
    }
  }

  if (!requireDatabase(res)) return;

  if (url.pathname === '/api/enem/filters' && req.method === 'GET') {
    const user = await requireUser(req, res);
    if (!user) return;
    const result = await pool.query('SELECT exam_year FROM enem_questions GROUP BY exam_year ORDER BY exam_year DESC');
    return send(res, 200, { years: result.rows.map(row => row.exam_year) });
  }

  if (url.pathname === '/api/enem/questions/random' && req.method === 'GET') {
    const user = await requireUser(req, res);
    if (!user) return;
    const area = url.searchParams.get('area') || '';
    const year = Number(url.searchParams.get('year') || 0);
    if (area && !/^[a-z-]{2,40}$/.test(area)) return send(res, 400, { error: 'Área inválida.' });
    if (year && (!Number.isInteger(year) || year < 1998 || year > 2100)) return send(res, 400, { error: 'Ano inválido.' });
    const result = await pool.query(
      `SELECT q.id, q.exam_year, q.question_index, q.area_slug, a.name AS area_name,
              q.title, q.context, q.statement, q.media, q.source_url,
              COALESCE(json_agg(json_build_object('letter', alt.letter, 'body', alt.body, 'media', alt.media) ORDER BY alt.letter)
                FILTER (WHERE alt.letter IS NOT NULL), '[]'::json) AS alternatives
       FROM enem_questions q
       LEFT JOIN enem_areas a ON a.slug=q.area_slug
       LEFT JOIN enem_alternatives alt ON alt.question_id=q.id
       WHERE ($1 = '' OR q.area_slug=$1) AND ($2 = 0 OR q.exam_year=$2)
       GROUP BY q.id, a.name
       ORDER BY random() LIMIT 1`, [area, year]
    );
    if (!result.rowCount) return send(res, 404, { error: 'Não encontramos questões para esses filtros.' });
    return send(res, 200, { question: result.rows[0] });
  }

  const enemAnswerMatch = url.pathname.match(/^\/api\/enem\/questions\/(\d+)\/answer$/);
  if (enemAnswerMatch && req.method === 'POST') {
    const user = await requireUser(req, res);
    if (!user) return;
    const { alternative } = await bodyJson(req);
    if (typeof alternative !== 'string' || !/^[A-E]$/.test(alternative)) return send(res, 400, { error: 'Selecione uma alternativa válida.' });
    const result = await pool.query('SELECT correct_alternative, source_url FROM enem_questions WHERE id=$1', [enemAnswerMatch[1]]);
    if (!result.rowCount) return send(res, 404, { error: 'Questão não encontrada.' });
    return send(res, 200, { correct: alternative === result.rows[0].correct_alternative?.trim(), correctAlternative: result.rows[0].correct_alternative?.trim(), sourceUrl: result.rows[0].source_url });
  }

  if ((url.pathname === '/api/auth/register' || url.pathname === '/api/auth/login') && (!sessionSecret || sessionSecret.length < 32)) {
    return send(res, 503, { error: 'Configure SESSION_SECRET com uma chave aleatória de pelo menos 32 caracteres.' });
  }

  if (url.pathname === '/api/auth/register' && req.method === 'POST') {
    const { email, password, displayName } = await bodyJson(req);
    if (!validEmail(email) || typeof password !== 'string' || password.length < 8 || password.length > 200 || typeof displayName !== 'string' || !displayName.trim() || displayName.trim().length > 80) {
      return send(res, 400, { error: 'Informe nome, e-mail válido e senha com pelo menos 8 caracteres.' });
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const user = await client.query(
        `INSERT INTO agora_users(email, password_hash, display_name)
         VALUES ($1, $2, $3) RETURNING id, email, display_name, role`,
        [email.trim().toLowerCase(), await hashPassword(password), displayName.trim()]
      );
      await client.query('INSERT INTO agora_user_profiles(user_id) VALUES ($1)', [user.rows[0].id]);
      await client.query('COMMIT');
      return send(res, 201, { user: user.rows[0] }, { 'set-cookie': `agora_session=${makeSession(user.rows[0].id)}; ${cookieOptions(60 * 60 * 24 * 14)}` });
    } catch (error) {
      await client.query('ROLLBACK');
      if (error.code === '23505') return send(res, 409, { error: 'Este e-mail já possui uma conta.' });
      throw error;
    } finally { client.release(); }
  }

  if (url.pathname === '/api/auth/login' && req.method === 'POST') {
    const { email, password } = await bodyJson(req);
    if (!validEmail(email) || typeof password !== 'string') return send(res, 400, { error: 'Informe e-mail e senha.' });
    const result = await pool.query('SELECT id, email, display_name, role, password_hash FROM agora_users WHERE lower(email) = lower($1) AND is_active = true', [email.trim()]);
    if (!result.rowCount || !await verifyPassword(password, result.rows[0].password_hash)) return send(res, 401, { error: 'E-mail ou senha incorretos.' });
    const user = result.rows[0];
    await pool.query('UPDATE agora_users SET last_login_at = now(), updated_at = now() WHERE id = $1', [user.id]);
    delete user.password_hash;
    return send(res, 200, { user }, { 'set-cookie': `agora_session=${makeSession(user.id)}; ${cookieOptions(60 * 60 * 24 * 14)}` });
  }

  if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
    return send(res, 200, { ok: true }, { 'set-cookie': `agora_session=; ${cookieOptions(0)}` });
  }

  if (url.pathname === '/api/me' && req.method === 'GET') {
    const user = await requireUser(req, res);
    if (!user) return;
    const result = await pool.query(
      `SELECT u.id, u.email, u.display_name, p.daily_goal_minutes, p.preferred_days, p.timezone, p.school_year, p.avatar_key,
              COALESCE((SELECT sum(sp.xp_total) FROM agora_subject_progress sp WHERE sp.user_id = u.id), 0)::int AS xp_total,
              COALESCE((SELECT max(sp.current_streak_days) FROM agora_subject_progress sp WHERE sp.user_id = u.id), 0)::int AS streak
       FROM agora_users u LEFT JOIN agora_user_profiles p ON p.user_id = u.id WHERE u.id = $1`, [user.id]
    );
    return send(res, 200, { user: result.rows[0] });
  }

  if (url.pathname === '/api/profile' && req.method === 'PUT') {
    const user = await requireUser(req, res);
    if (!user) return;
    const { displayName, dailyGoalMinutes, preferredDays, avatarKey } = await bodyJson(req);
    if (typeof displayName !== 'string' || !displayName.trim() || displayName.trim().length > 80 || ![15, 30, 60, 120].includes(Number(dailyGoalMinutes)) || !Array.isArray(preferredDays) || preferredDays.some(day => !['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].includes(day)) || (avatarKey != null && (typeof avatarKey !== 'string' || avatarKey.length > 500))) {
      return send(res, 400, { error: 'Revise nome, meta, dias de estudo e avatar.' });
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE agora_users SET display_name = $2, updated_at = now() WHERE id = $1', [user.id, displayName.trim()]);
      await client.query(
        `INSERT INTO agora_user_profiles(user_id, daily_goal_minutes, preferred_days, avatar_key, updated_at)
         VALUES ($1, $2, $3::jsonb, $4, now())
         ON CONFLICT(user_id) DO UPDATE SET daily_goal_minutes = EXCLUDED.daily_goal_minutes,
           preferred_days = EXCLUDED.preferred_days, avatar_key = EXCLUDED.avatar_key, updated_at = now()`,
        [user.id, Number(dailyGoalMinutes), JSON.stringify(preferredDays), avatarKey || null]
      );
      await client.query('COMMIT');
      return send(res, 200, { ok: true });
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }

  if (url.pathname === '/api/tracks' && req.method === 'GET') {
    const userId = readSession(req);
    const result = await pool.query(
      `SELECT t.slug, t.name, t.area_slug, t.mentor_name, t.accent_color, t.next_lesson_title, t.sort_order,
              count(DISTINCT l.id)::int AS lesson_count,
              count(DISTINCT lp.lesson_id) FILTER (WHERE lp.status = 'completed')::int AS completed_count,
              COALESCE(max(sp.xp_total), 0)::int AS xp_total,
              (SELECT count(*)::int FROM agora_track_modules m WHERE m.track_id=t.id AND m.is_published=true) AS module_count,
              (SELECT count(*)::int FROM agora_track_modules m
               WHERE m.track_id=t.id AND m.is_published=true
                 AND EXISTS (SELECT 1 FROM agora_lessons ml WHERE ml.module_id=m.id AND ml.is_published=true)
                 AND NOT EXISTS (SELECT 1 FROM agora_lessons ml
                   WHERE ml.module_id=m.id AND ml.is_published=true
                     AND NOT EXISTS (SELECT 1 FROM agora_lesson_progress mlp
                       WHERE mlp.lesson_id=ml.id AND mlp.user_id=$1 AND mlp.status='completed'))) AS module_completed_count
       FROM agora_subject_tracks t
       LEFT JOIN agora_lessons l ON l.track_id = t.id AND l.is_published = true
       LEFT JOIN agora_lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = $1
       LEFT JOIN agora_subject_progress sp ON sp.track_id = t.id AND sp.user_id = $1
       WHERE t.is_active = true
       GROUP BY t.id
       ORDER BY t.sort_order`, [userId]
    );
    return send(res, 200, { tracks: result.rows });
  }

  const trackMatch = url.pathname.match(/^\/api\/tracks\/([a-z0-9-]+)$/);
  if (trackMatch && req.method === 'GET') {
    const userId = readSession(req);
    const result = await pool.query(
      `SELECT t.slug, t.name, t.area_slug, t.mentor_name, t.accent_color, m.slug AS module_slug, l.id AS lesson_id, l.slug AS lesson_slug,
              l.sequence_no, l.title AS lesson_title, l.summary, l.explanation_md, l.review_summary, l.objectives, l.estimated_minutes,
              e.slug AS exercise_slug, e.position AS exercise_position, e.interaction_type, e.prompt,
              e.alternatives, e.interaction_data, e.feedback, e.editorial_status
       FROM agora_subject_tracks t
       LEFT JOIN agora_track_modules m ON m.track_id = t.id AND m.is_published = true
       LEFT JOIN agora_lessons l ON l.track_id = t.id AND l.is_published = true AND (m.id IS NULL OR l.module_id=m.id)
       LEFT JOIN agora_exercises e ON e.lesson_id = l.id AND ($2 = 'development' OR e.editorial_status = 'approved')
       WHERE t.slug = $1 AND t.is_active = true
       ORDER BY m.position, l.sequence_no, e.position`, [trackMatch[1], environment]
    );
    if (!result.rowCount) return send(res, 404, { error: 'Trilha não encontrada.' });
    const first = result.rows[0];
    const lessonsById = new Map();
    for (const row of result.rows) {
      if (!row.lesson_slug) continue;
      if (!lessonsById.has(row.lesson_id)) lessonsById.set(row.lesson_id, {
        slug: row.lesson_slug, moduleSlug: row.module_slug, sequence: row.sequence_no, title: row.lesson_title, summary: row.summary,
        explanation: row.explanation_md, reviewSummary: row.review_summary || {}, objectives: row.objectives, estimatedMinutes: row.estimated_minutes, exercises: []
      });
      if (row.exercise_slug) lessonsById.get(row.lesson_id).exercises.push({
        slug: row.exercise_slug, position: row.exercise_position, interactionType: row.interaction_type,
        prompt: row.prompt, alternatives: row.alternatives, interactionData: row.interaction_data,
        feedback: row.feedback, editorialStatus: row.editorial_status
      });
    }
    const lessons = [...lessonsById.values()];
    const phaseProgressResult = await pool.query(
      `WITH lesson_exercises AS (
         SELECT l.id AS lesson_id, l.slug AS lesson_slug, e.id AS exercise_id, e.slug AS exercise_slug,
                COALESCE(NULLIF(e.interaction_data->>'phaseNo', '')::int, 1) AS phase_no,
                NULLIF(e.interaction_data->>'phaseTitle', '') AS phase_title
         FROM agora_lessons l
         JOIN agora_subject_tracks t ON t.id=l.track_id
         JOIN agora_exercises e ON e.lesson_id=l.id AND ($3='development' OR e.editorial_status='approved')
         WHERE t.slug=$1 AND l.is_published=true
       )
       SELECT le.lesson_slug, le.phase_no,
              COALESCE(max(le.phase_title), 'Fase ' || le.phase_no::text) AS phase_title,
              count(DISTINCT le.exercise_id)::int AS exercise_count,
              count(DISTINCT le.exercise_id) FILTER (WHERE a.exercise_id IS NOT NULL)::int AS completed_exercise_count,
              COALESCE(array_agg(DISTINCT le.exercise_slug) FILTER (WHERE a.exercise_id IS NOT NULL), ARRAY[]::text[]) AS completed_exercise_slugs
       FROM lesson_exercises le
       LEFT JOIN agora_exercise_attempts a ON a.exercise_id=le.exercise_id AND a.user_id=$2 AND a.is_correct=true
       GROUP BY le.lesson_slug, le.phase_no
       ORDER BY le.lesson_slug, le.phase_no`, [trackMatch[1], userId, environment]
    );
    const phasesByLesson = new Map();
    for (const phase of phaseProgressResult.rows) {
      if (!phasesByLesson.has(phase.lesson_slug)) phasesByLesson.set(phase.lesson_slug, []);
      phasesByLesson.get(phase.lesson_slug).push({
        phaseNo: phase.phase_no,
        phaseTitle: phase.phase_title,
        exerciseCount: phase.exercise_count,
        completedExerciseCount: phase.completed_exercise_count,
        completedExerciseSlugs: phase.completed_exercise_slugs
      });
    }
    for (const lesson of lessons) lesson.phaseProgress = phasesByLesson.get(lesson.slug) || [];
    const modulesResult = await pool.query(
      `SELECT m.slug, m.position, m.title, m.summary,
              count(DISTINCT l.id)::int AS lesson_count,
              count(DISTINCT e.id)::int AS exercise_count
       FROM agora_track_modules m
       JOIN agora_subject_tracks t ON t.id=m.track_id
       LEFT JOIN agora_lessons l ON l.module_id=m.id AND l.is_published=true
       LEFT JOIN agora_exercises e ON e.lesson_id=l.id AND ($2='development' OR e.editorial_status='approved')
       WHERE t.slug=$1 AND m.is_published=true
       GROUP BY m.id ORDER BY m.position`, [trackMatch[1], environment]
    );
    const modules = modulesResult.rows.map(row => ({
      slug: row.slug, position: row.position, title: row.title, summary: row.summary,
      lessonCount: row.lesson_count, exerciseCount: row.exercise_count
    }));
    return send(res, 200, { track: { slug: first.slug, name: first.name, area: first.area_slug, mentor: first.mentor_name, color: first.accent_color }, modules, lessons });
  }

  const lessonMatch = url.pathname.match(/^\/api\/lessons\/([a-z0-9-]+)\/answer$/);
  if (lessonMatch && req.method === 'POST') {
    const user = await requireUser(req, res);
    if (!user) return;
    const { exerciseSlug, selectedKey, responseData = {}, responseTimeMs } = await bodyJson(req);
    if (typeof exerciseSlug !== 'string' || !Number.isInteger(responseTimeMs) || responseTimeMs < 0 || responseTimeMs > 3600000 || !responseData || typeof responseData !== 'object' || Array.isArray(responseData)) return send(res, 400, { error: 'Resposta inválida.' });
    const exercise = await pool.query(
      `SELECT e.id, e.correct_key, e.feedback, e.interaction_type, e.interaction_data, l.id AS lesson_id FROM agora_exercises e
       JOIN agora_lessons l ON l.id = e.lesson_id WHERE l.slug = $1 AND e.slug = $2
         AND ($3 = 'development' OR e.editorial_status = 'approved')`,
      [lessonMatch[1], exerciseSlug, environment]
    );
    if (!exercise.rowCount) return send(res, 404, { error: 'Exercício não encontrado ou ainda não publicado.' });
    const item = exercise.rows[0];
    let correct = false;
    let storedKey = selectedKey;
    if (item.interaction_type === 'matching') {
      const expectedPairs = item.interaction_data?.pairs || [];
      const submittedPairs = responseData.matches;
      correct = Array.isArray(submittedPairs) && submittedPairs.length === expectedPairs.length &&
        expectedPairs.every(pair => submittedPairs.some(match => match?.left === pair.left && match?.right === pair.right)) &&
        new Set(submittedPairs.map(match => match?.left)).size === expectedPairs.length &&
        new Set(submittedPairs.map(match => match?.right)).size === expectedPairs.length;
      storedKey = correct ? item.correct_key.trim() : (item.correct_key.trim() === 'A' ? 'B' : 'A');
    } else {
      if (!/^[A-E]$/.test(selectedKey || '')) return send(res, 400, { error: 'Resposta inválida.' });
      correct = selectedKey === item.correct_key.trim();
    }
    const attempt = await pool.query('SELECT COALESCE(max(attempt_no), 0)::int + 1 AS next FROM agora_exercise_attempts WHERE user_id = $1 AND exercise_id = $2', [user.id, item.id]);
    await pool.query(
      `INSERT INTO agora_exercise_attempts(user_id, exercise_id, attempt_no, selected_key, is_correct, response_data, response_time_ms)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`, [user.id, item.id, attempt.rows[0].next, storedKey, correct, JSON.stringify(responseData), responseTimeMs]
    );
    return send(res, 200, { correct, feedback: item.feedback });
  }

  const completeMatch = url.pathname.match(/^\/api\/lessons\/([a-z0-9-]+)\/complete$/);
  if (completeMatch && req.method === 'POST') {
    const user = await requireUser(req, res);
    if (!user) return;
    const lesson = await pool.query(
      `SELECT l.id, l.track_id, count(DISTINCT e.id)::int AS exercise_count,
              count(DISTINCT e.id) FILTER (WHERE EXISTS (
                SELECT 1 FROM agora_exercise_attempts a
                WHERE a.user_id = $3 AND a.exercise_id = e.id AND a.is_correct = true
              ))::int AS correct_count
       FROM agora_lessons l
       LEFT JOIN agora_exercises e ON e.lesson_id = l.id AND ($2 = 'development' OR e.editorial_status = 'approved')
       WHERE l.slug = $1 GROUP BY l.id`, [completeMatch[1], environment, user.id]
    );
    if (!lesson.rowCount) return send(res, 404, { error: 'Aula não encontrada.' });
    const item = lesson.rows[0];
    if (!item.exercise_count || item.correct_count < item.exercise_count) return send(res, 409, { error: 'Acerte todas as questões antes de concluir a tarefa.' });
    const already = await pool.query('SELECT 1 FROM agora_lesson_progress WHERE user_id = $1 AND lesson_id = $2 AND status = \'completed\'', [user.id, item.id]);
    if (already.rowCount) return send(res, 200, { ok: true, xp: 0, alreadyCompleted: true });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const xp = 30;
      await client.query(
        `INSERT INTO agora_lesson_progress(user_id, lesson_id, status, best_score, attempts, xp_earned, started_at, completed_at, last_accessed_at)
         SELECT $1, $2, 'completed', 100, count(a.*), $3, now(), now(), now()
         FROM agora_exercises e JOIN agora_exercise_attempts a ON a.exercise_id = e.id
         WHERE a.user_id = $1 AND e.lesson_id = $2
         ON CONFLICT(user_id, lesson_id) DO UPDATE SET status = 'completed', best_score = 100,
           attempts = EXCLUDED.attempts, xp_earned = greatest(agora_lesson_progress.xp_earned, EXCLUDED.xp_earned),
           completed_at = COALESCE(agora_lesson_progress.completed_at, now()), last_accessed_at = now()`,
        [user.id, item.id, xp]
      );
      await client.query(
        `INSERT INTO agora_subject_progress(user_id, track_id, xp_total, lessons_completed, current_streak_days, longest_streak_days, last_study_date, updated_at)
         VALUES ($1, $2, $3, 1, 1, 1, current_date, now())
         ON CONFLICT(user_id, track_id) DO UPDATE SET xp_total = agora_subject_progress.xp_total + $3,
           lessons_completed = greatest(agora_subject_progress.lessons_completed, 1),
           current_streak_days = CASE WHEN agora_subject_progress.last_study_date = current_date THEN agora_subject_progress.current_streak_days
             WHEN agora_subject_progress.last_study_date = current_date - 1 THEN agora_subject_progress.current_streak_days + 1 ELSE 1 END,
           longest_streak_days = greatest(agora_subject_progress.longest_streak_days,
             CASE WHEN agora_subject_progress.last_study_date = current_date - 1 THEN agora_subject_progress.current_streak_days + 1 ELSE 1 END),
           last_study_date = current_date, updated_at = now()`, [user.id, item.track_id, xp]
      );
      await client.query(
        `INSERT INTO agora_daily_activity(user_id, activity_date, minutes_studied, xp_earned, exercises_answered, goal_met)
         VALUES ($1, current_date, 10, $2, $3, false)
         ON CONFLICT(user_id, activity_date) DO UPDATE SET minutes_studied = agora_daily_activity.minutes_studied + 10,
           xp_earned = agora_daily_activity.xp_earned + $2, exercises_answered = agora_daily_activity.exercises_answered + $3`, [user.id, xp, item.exercise_count]
      );
      await client.query('COMMIT');
      return send(res, 200, { ok: true, xp });
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }

  return send(res, 404, { error: 'Endpoint não encontrado.' });
}

async function serveStatic(req, res, url) {
  const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
  const target = path.resolve(root, `.${pathname}`);
  if (!target.startsWith(`${root}${path.sep}`) && target !== path.join(root, 'index.html')) {
    res.writeHead(403); return res.end('Acesso negado.');
  }
  try { await access(target); }
  catch { res.writeHead(404); return res.end('Arquivo não encontrado.'); }
  res.writeHead(200, { 'content-type': mimeTypes[path.extname(target)] || 'application/octet-stream' });
  createReadStream(target).pipe(res);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) await handleApi(req, res, url);
    else if (['GET', 'HEAD'].includes(req.method)) await serveStatic(req, res, url);
    else send(res, 405, { error: 'Método não permitido.' });
  } catch (error) {
    console.error('Falha na requisição:', error.message);
    if (!res.headersSent) send(res, 500, { error: 'Ocorreu um erro no servidor.' });
    else res.end();
  }
});

if (sessionSecret && sessionSecret.length < 32) throw new Error('SESSION_SECRET precisa ter pelo menos 32 caracteres.');
server.listen(port, host, () => console.log(`Ágora disponível em http://localhost:${port}`));
