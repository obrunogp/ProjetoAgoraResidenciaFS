package br.com.agora;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.postgresql.util.PGobject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import jakarta.servlet.http.HttpServletRequest;

import java.lang.reflect.Array;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.*;
import java.util.regex.Pattern;
import java.util.concurrent.ThreadLocalRandom;

@RestController
public class AgoraApiController implements WebMvcConfigurer {
    private static final Logger log = LoggerFactory.getLogger(AgoraApiController.class);
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern AREA = Pattern.compile("^[a-z-]{2,40}$");
    private static final Pattern ALTERNATIVE = Pattern.compile("^[A-E]$");
    private static final Set<String> WEEKDAYS = Set.of("Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb");
    private static final int LOGIN_LIMIT = 12;

    private final JdbcTemplate jdbc;
    private final TransactionTemplate transactions;
    private final SessionSecurity sessions;
    private final ObjectMapper mapper;
    private final String environment;
    private final Path projectRoot = Path.of(".").toAbsolutePath().normalize();

    public AgoraApiController(JdbcTemplate jdbc, DataSourceTransactionManager transactionManager,
                              SessionSecurity sessions, ObjectMapper mapper,
                              @Value("${NODE_ENV:production}") String environment) {
        this.jdbc = jdbc;
        this.transactions = new TransactionTemplate(transactionManager);
        this.sessions = sessions;
        this.mapper = mapper;
        this.environment = environment;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/assets/**")
                .addResourceLocations(projectRoot.resolve("assets").toUri().toString());
        registry.addResourceHandler("/css/**")
                .addResourceLocations(projectRoot.resolve("css").toUri().toString());
        registry.addResourceHandler("/js/**")
                .addResourceLocations(projectRoot.resolve("js").toUri().toString());
    }

    @GetMapping(value = {"/", "/index.html"}, produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<Resource> index() {
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML)
                .body(new FileSystemResource(projectRoot.resolve("index.html")));
    }

    @GetMapping(value = "/icon-library.html", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<Resource> iconLibrary() {
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML)
                .body(new FileSystemResource(projectRoot.resolve("icon-library.html")));
    }

    @GetMapping("/api/health")
    public ResponseEntity<?> health() {
        try {
            Map<String, Object> result = new LinkedHashMap<>(jdbc.queryForMap("SELECT current_database() AS database, now() AS checked_at"));
            result.put("status", "ok");
            return ResponseEntity.ok(result);
        } catch (Exception error) {
            return json(HttpStatus.SERVICE_UNAVAILABLE, Map.of("status", "unavailable", "error", "Não foi possível acessar o PostgreSQL. Confira DATABASE_URL e se as migrações foram aplicadas."));
        }
    }

    @GetMapping("/api/enem/filters")
    public Map<String, Object> enemFilters(HttpServletRequest request) {
        requireUser(request);
        return Map.of("years", jdbc.queryForList("SELECT exam_year FROM enem_questions GROUP BY exam_year ORDER BY exam_year DESC", Integer.class));
    }

    @GetMapping("/api/enem/questions/random")
    public Map<String, Object> randomEnemQuestion(@RequestParam(defaultValue = "") String area,
                                                   @RequestParam(defaultValue = "0") int year,
                                                   HttpServletRequest request) {
        requireUser(request);
        if (!area.isEmpty() && !AREA.matcher(area).matches()) throw new ApiException(400, "Área inválida.");
        if (year != 0 && (year < 1998 || year > 2100)) throw new ApiException(400, "Ano inválido.");
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT q.id, q.exam_year, q.question_index, q.area_slug, a.name AS area_name,
                       q.title, q.context, q.statement, q.media, q.source_url,
                       COALESCE(json_agg(json_build_object('letter', alt.letter, 'body', alt.body, 'media', alt.media) ORDER BY alt.letter)
                         FILTER (WHERE alt.letter IS NOT NULL), '[]'::json) AS alternatives
                FROM enem_questions q
                LEFT JOIN enem_areas a ON a.slug=q.area_slug
                LEFT JOIN enem_alternatives alt ON alt.question_id=q.id
                WHERE (? = '' OR q.area_slug=?) AND (? = 0 OR q.exam_year=?)
                GROUP BY q.id, a.name ORDER BY random() LIMIT 1
                """, area, area, year, year);
        if (rows.isEmpty()) throw new ApiException(404, "Não encontramos questões para esses filtros.");
        return Map.of("question", normalizeRow(rows.getFirst(), Set.of("alternatives", "media")));
    }

    @PostMapping("/api/enem/questions/{id}/answer")
    public Map<String, Object> answerEnemQuestion(@PathVariable long id, @RequestBody Map<String, Object> body,
                                                   HttpServletRequest request) {
        requireUser(request);
        String alternative = string(body.get("alternative"));
        if (alternative == null || !ALTERNATIVE.matcher(alternative).matches()) throw new ApiException(400, "Selecione uma alternativa válida.");
        List<Map<String, Object>> rows = jdbc.queryForList("SELECT correct_alternative, source_url FROM enem_questions WHERE id=?", id);
        if (rows.isEmpty()) throw new ApiException(404, "Questão não encontrada.");
        Map<String, Object> row = rows.getFirst();
        String correct = string(row.get("correct_alternative"));
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("correct", alternative.equals(correct == null ? null : correct.trim()));
        result.put("correctAlternative", correct == null ? null : correct.trim());
        result.put("sourceUrl", row.get("source_url"));
        return result;
    }

    @PostMapping("/api/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> body) {
        requireSessionSecret();
        String email = string(body.get("email"));
        String password = string(body.get("password"));
        String displayName = string(body.get("displayName"));
        if (!validEmail(email) || password == null || password.length() < 8 || password.length() > 200 ||
                displayName == null || displayName.trim().isEmpty() || displayName.trim().length() > 80) {
            throw new ApiException(400, "Informe nome, e-mail válido e senha com pelo menos 8 caracteres.");
        }
        try {
            Map<String, Object> user = transactions.execute(status -> {
                Map<String, Object> created = jdbc.queryForMap("""
                        INSERT INTO agora_users(email, password_hash, display_name)
                        VALUES (?, ?, ?) RETURNING id, email, display_name, role
                        """, email.trim().toLowerCase(Locale.ROOT), sessions.hashPassword(password), displayName.trim());
                jdbc.update("INSERT INTO agora_user_profiles(user_id) VALUES (?)", created.get("id"));
                return created;
            });
            return ResponseEntity.status(HttpStatus.CREATED).header("Set-Cookie", sessions.cookie(uuid(user.get("id"))))
                    .body(Map.of("user", normalizeRow(user, Set.of())));
        } catch (DataIntegrityViolationException error) {
            throw new ApiException(409, "Este e-mail já possui uma conta.");
        }
    }

    @PostMapping("/api/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        requireSessionSecret();
        if (isLoginRateLimited(request.getRemoteAddr())) throw new ApiException(429, "Muitas tentativas. Aguarde 15 minutos e tente novamente.");
        String email = string(body.get("email"));
        String password = string(body.get("password"));
        if (!validEmail(email) || password == null) throw new ApiException(400, "Informe e-mail e senha.");
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT id, email, display_name, role, password_hash FROM agora_users
                WHERE lower(email)=lower(?) AND is_active=true
                """, email.trim());
        if (rows.isEmpty() || !sessions.verifyPassword(password, string(rows.getFirst().get("password_hash")))) {
            recordLoginFailure(request.getRemoteAddr());
            throw new ApiException(401, "E-mail ou senha incorretos.");
        }
        Map<String, Object> user = new LinkedHashMap<>(rows.getFirst());
        jdbc.update("UPDATE agora_users SET last_login_at=now(), updated_at=now() WHERE id=?", user.get("id"));
        user.remove("password_hash");
        return ResponseEntity.ok().header("Set-Cookie", sessions.cookie(uuid(user.get("id"))))
                .body(Map.of("user", normalizeRow(user, Set.of())));
    }

    @PostMapping("/api/auth/logout")
    public ResponseEntity<Map<String, Object>> logout(HttpServletRequest request) {
        sessions.revoke(request);
        return ResponseEntity.ok().header("Set-Cookie", sessions.clearCookie()).body(Map.of("ok", true));
    }

    @PutMapping("/api/account")
    public ResponseEntity<?> updateAccount(HttpServletRequest request, @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(request);
        String name = string(body.get("displayName"));
        String email = string(body.get("email"));
        String currentPassword = string(body.get("currentPassword"));
        boolean emailChanged = !email.trim().equalsIgnoreCase(string(user.get("email")));
        if (name == null || name.isBlank() || name.trim().length() > 80 || !validEmail(email) ||
                (emailChanged && (currentPassword == null || currentPassword.isBlank())))
            throw new ApiException(400, "Confira o nome e o e-mail. Para trocar o e-mail, confirme sua senha atual.");
        if (emailChanged) {
            Map<String, Object> credentials = jdbc.queryForMap("SELECT password_hash FROM agora_users WHERE id=?", user.get("id"));
            if (!sessions.verifyPassword(currentPassword, string(credentials.get("password_hash"))))
                throw new ApiException(401, "A senha atual está incorreta.");
        }
        try {
            transactions.execute(status -> {
                jdbc.update("UPDATE agora_users SET email=?,display_name=?,updated_at=now() WHERE id=?", email.trim().toLowerCase(Locale.ROOT), name.trim(), user.get("id"));
                if (emailChanged) jdbc.update("DELETE FROM agora_sessions WHERE user_id=?", user.get("id"));
                return null;
            });
        } catch (DataIntegrityViolationException error) {
            throw new ApiException(409, "Este e-mail já está em uso.");
        }
        UUID userId = uuid(user.get("id"));
        return ResponseEntity.ok().header("Set-Cookie", sessions.cookie(userId)).body(Map.of("ok", true, "displayName", name.trim(), "email", email.trim().toLowerCase(Locale.ROOT)));
    }

    @GetMapping("/api/me")
    public Map<String, Object> me(HttpServletRequest request) {
        Map<String, Object> user = requireUser(request);
        Map<String, Object> profile = jdbc.queryForMap("""
                SELECT u.id, u.email, u.display_name, p.daily_goal_minutes, p.preferred_days, p.timezone, p.school_year, p.avatar_key,
                       COALESCE((SELECT sum(sp.xp_total) FROM agora_subject_progress sp WHERE sp.user_id=u.id), 0)::int AS xp_total,
                       COALESCE((SELECT max(sp.current_streak_days) FROM agora_subject_progress sp WHERE sp.user_id=u.id), 0)::int AS streak,
                       COALESCE((SELECT da.minutes_studied FROM agora_daily_activity da WHERE da.user_id=u.id AND da.activity_date=current_date),0)::int AS today_minutes,
                       (SELECT count(*)::int FROM agora_lesson_progress lp WHERE lp.user_id=u.id AND lp.status='completed') AS completed_lessons,
                       (SELECT count(*)::int FROM agora_lessons l WHERE l.is_published=true) AS total_lessons
                FROM agora_users u LEFT JOIN agora_user_profiles p ON p.user_id=u.id WHERE u.id=?
                """, user.get("id"));
        return Map.of("user", normalizeRow(profile, Set.of("preferred_days")));
    }

    @GetMapping("/api/daily-challenge")
    public Map<String, Object> dailyChallenge(HttpServletRequest request) {
        Map<String, Object> user = requireUser(request);
        List<Map<String, Object>> questions = jdbc.queryForList("""
                SELECT q.id,q.subject_slug,q.statement,q.is_true,q.explanation,q.topic,q.difficulty
                FROM agora_daily_challenge_questions q
                WHERE q.is_active=true
                ORDER BY md5(current_date::text || ':' || q.subject_slug || ':' || q.id::text)
                LIMIT 5
                """);
        if (questions.size() < 5) throw new ApiException(503, "O desafio diário ainda não tem questões suficientes.");
        List<Map<String, Object>> previous = jdbc.queryForList("""
                SELECT question_id,is_correct FROM agora_daily_challenge_answers
                WHERE user_id=? AND challenge_date=current_date ORDER BY question_order
                """, user.get("id"));
        List<Map<String, Object>> publicQuestions = questions.stream().map(question -> {
            Map<String,Object> item = new LinkedHashMap<>(question);
            item.remove("is_true");
            return item;
        }).toList();
        return Map.of("date", java.time.LocalDate.now(), "questions", publicQuestions,
                "answers", previous, "completed", previous.size() == 5,
                "rewarded", !jdbc.queryForList("SELECT 1 FROM agora_daily_challenge_rewards WHERE user_id=? AND challenge_date=current_date", Integer.class, user.get("id")).isEmpty());
    }

    @PostMapping("/api/daily-challenge/answer")
    public Map<String, Object> answerDailyChallenge(@RequestBody Map<String,Object> body, HttpServletRequest request) {
        Map<String,Object> user = requireUser(request);
        Number rawId = body.get("questionId") instanceof Number n ? n : null;
        Object rawAnswer = body.get("answer");
        if (rawId == null || !(rawAnswer instanceof Boolean answer)) throw new ApiException(400,"Resposta inválida.");
        return transactions.execute(status -> {
            Integer order = jdbc.queryForObject("""
                    SELECT question_order FROM (
                      SELECT id,row_number() OVER (ORDER BY md5(current_date::text || ':' || subject_slug || ':' || id::text))::int AS question_order
                      FROM agora_daily_challenge_questions WHERE is_active=true
                    ) daily WHERE id=? AND question_order<=5
                    """, Integer.class, rawId.longValue());
            if (order == null) throw new ApiException(400,"Esta questão não faz parte do desafio de hoje.");
            List<Map<String,Object>> existing = jdbc.queryForList("SELECT is_correct FROM agora_daily_challenge_answers WHERE user_id=? AND challenge_date=current_date AND question_id=?",user.get("id"),rawId.longValue());
            if (!existing.isEmpty()) {
                boolean wasCorrect = Boolean.TRUE.equals(existing.getFirst().get("is_correct"));
                String priorExplanation = jdbc.queryForObject("SELECT explanation FROM agora_daily_challenge_questions WHERE id=?",String.class,rawId.longValue());
                int priorAnswered = jdbc.queryForObject("SELECT count(*)::int FROM agora_daily_challenge_answers WHERE user_id=? AND challenge_date=current_date",Integer.class,user.get("id"));
                int priorCorrect = jdbc.queryForObject("SELECT count(*)::int FROM agora_daily_challenge_answers WHERE user_id=? AND challenge_date=current_date AND is_correct=true",Integer.class,user.get("id"));
                return Map.of("correct",wasCorrect,"explanation",priorExplanation,"answered",priorAnswered,"correctCount",priorCorrect,"finished",priorAnswered==5,"xp",0,"rewarded",false,"alreadyAnswered",true);
            }
            Boolean correct = jdbc.queryForObject("SELECT is_true=? FROM agora_daily_challenge_questions WHERE id=? AND is_active=true",Boolean.class,answer,rawId.longValue());
            if (correct == null) throw new ApiException(404,"Questão não encontrada.");
            String explanation = jdbc.queryForObject("SELECT explanation FROM agora_daily_challenge_questions WHERE id=?",String.class,rawId.longValue());
            jdbc.update("INSERT INTO agora_daily_challenge_answers(user_id,challenge_date,question_id,question_order,answer,is_correct) VALUES (?,current_date,?,?,?,?)",user.get("id"),rawId.longValue(),order,answer,correct);
            int answered = jdbc.queryForObject("SELECT count(*)::int FROM agora_daily_challenge_answers WHERE user_id=? AND challenge_date=current_date",Integer.class,user.get("id"));
            int correctCount = jdbc.queryForObject("SELECT count(*)::int FROM agora_daily_challenge_answers WHERE user_id=? AND challenge_date=current_date AND is_correct=true",Integer.class,user.get("id"));
            int xp = 0; boolean rewarded = false;
            if(answered==5){ xp=30+(correctCount>=5?20:correctCount==4?10:correctCount==3?5:0);
                int inserted=jdbc.update("INSERT INTO agora_daily_challenge_rewards(user_id,challenge_date,correct_count,xp_earned) VALUES (?,current_date,?,?) ON CONFLICT(user_id,challenge_date) DO NOTHING",user.get("id"),correctCount,xp);
                if(inserted>0){ rewarded=true; jdbc.update("INSERT INTO agora_subject_progress(user_id,track_id,xp_total,updated_at) VALUES (?,?,?,now()) ON CONFLICT(user_id,track_id) DO UPDATE SET xp_total=agora_subject_progress.xp_total+excluded.xp_total,updated_at=now()",user.get("id"),jdbc.queryForObject("SELECT id FROM agora_subject_tracks WHERE slug='matematica'",Long.class),xp); jdbc.update("INSERT INTO agora_daily_activity(user_id,activity_date,xp_earned,exercises_answered) VALUES (?,current_date,?,5) ON CONFLICT(user_id,activity_date) DO UPDATE SET xp_earned=agora_daily_activity.xp_earned+excluded.xp_earned,exercises_answered=agora_daily_activity.exercises_answered+excluded.exercises_answered",user.get("id"),xp); }
            }
            return Map.of("correct",correct,"explanation",explanation,"answered",answered,"correctCount",correctCount,"finished",answered==5,"xp",xp,"rewarded",rewarded);
        });
    }

    @PutMapping("/api/profile")
    public Map<String, Object> updateProfile(HttpServletRequest request, @RequestBody Map<String, Object> body) {
        Map<String, Object> user = requireUser(request);
        String displayName = string(body.get("displayName"));
        Number goal = body.get("dailyGoalMinutes") instanceof Number n ? n : null;
        Object rawDays = body.get("preferredDays");
        String avatarKey = string(body.get("avatarKey"));
        boolean validDays = rawDays instanceof List<?> list && list.stream().allMatch(day -> day instanceof String s && WEEKDAYS.contains(s));
        if (displayName == null || displayName.trim().isEmpty() || displayName.trim().length() > 80 || goal == null ||
                !Set.of(15, 30, 60, 120).contains(goal.intValue()) || !validDays ||
                (body.get("avatarKey") != null && (avatarKey == null || avatarKey.length() > 500))) {
            throw new ApiException(400, "Revise nome, meta, dias de estudo e avatar.");
        }
        @SuppressWarnings("unchecked") List<String> days = (List<String>) rawDays;
        transactions.execute(status -> {
            jdbc.update("UPDATE agora_users SET display_name=?, updated_at=now() WHERE id=?", displayName.trim(), user.get("id"));
            jdbc.update("""
                    INSERT INTO agora_user_profiles(user_id, daily_goal_minutes, preferred_days, avatar_key, updated_at)
                    VALUES (?, ?, ?::jsonb, ?, now())
                    ON CONFLICT(user_id) DO UPDATE SET daily_goal_minutes=excluded.daily_goal_minutes,
                      preferred_days=excluded.preferred_days, avatar_key=excluded.avatar_key, updated_at=now()
                    """, user.get("id"), goal.intValue(), writeJson(days), avatarKey);
            return null;
        });
        return Map.of("ok", true);
    }

    @GetMapping("/api/tracks")
    public Map<String, Object> tracks(HttpServletRequest request) {
        UUID userId = sessions.readSession(request);
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT t.slug, t.name, t.area_slug, t.mentor_name, t.accent_color, t.next_lesson_title, t.sort_order,
                       count(DISTINCT l.id)::int AS lesson_count,
                       count(DISTINCT lp.lesson_id) FILTER (WHERE lp.status='completed')::int AS completed_count,
                       COALESCE(max(sp.xp_total),0)::int AS xp_total,
                       (SELECT count(*)::int FROM agora_track_modules m WHERE m.track_id=t.id AND m.is_published=true) AS module_count,
                       (SELECT count(*)::int FROM agora_track_modules m
                        WHERE m.track_id=t.id AND m.is_published=true
                          AND EXISTS (SELECT 1 FROM agora_lessons ml WHERE ml.module_id=m.id AND ml.is_published=true)
                          AND NOT EXISTS (SELECT 1 FROM agora_lessons ml WHERE ml.module_id=m.id AND ml.is_published=true
                            AND NOT EXISTS (SELECT 1 FROM agora_lesson_progress mlp
                              WHERE mlp.lesson_id=ml.id AND mlp.user_id=? AND mlp.status='completed'))) AS module_completed_count
                FROM agora_subject_tracks t
                LEFT JOIN agora_lessons l ON l.track_id=t.id AND l.is_published=true
                LEFT JOIN agora_lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?
                LEFT JOIN agora_subject_progress sp ON sp.track_id=t.id AND sp.user_id=?
                WHERE t.is_active=true GROUP BY t.id ORDER BY t.sort_order
                """, userId, userId, userId);
        return Map.of("tracks", rows);
    }

    @GetMapping("/api/tracks/{slug}")
    public Map<String, Object> track(@PathVariable String slug, HttpServletRequest request) {
        UUID userId = sessions.readSession(request);
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT t.slug, t.name, t.area_slug, t.mentor_name, t.accent_color,
                       m.slug AS module_slug, l.id AS lesson_id, l.slug AS lesson_slug,
                       l.sequence_no, l.title AS lesson_title, l.summary, l.explanation_md, l.review_summary, l.objectives, l.estimated_minutes,
                       e.slug AS exercise_slug, e.position AS exercise_position, e.interaction_type, e.prompt,
                       e.alternatives, e.interaction_data, e.feedback, e.editorial_status
                FROM agora_subject_tracks t
                LEFT JOIN agora_track_modules m ON m.track_id=t.id AND m.is_published=true
                LEFT JOIN agora_lessons l ON l.track_id=t.id AND l.is_published=true AND (m.id IS NULL OR l.module_id=m.id)
                LEFT JOIN agora_exercises e ON e.lesson_id=l.id AND (?='development' OR e.editorial_status='approved')
                WHERE t.slug=? AND t.is_active=true ORDER BY m.position,l.sequence_no,e.position
                """, environment, slug);
        if (rows.isEmpty()) throw new ApiException(404, "Trilha não encontrada.");
        Map<String, Object> first = rows.getFirst();
        LinkedHashMap<Long, Map<String, Object>> lessonsById = new LinkedHashMap<>();
        for (Map<String, Object> row : rows) {
            Long lessonId = numberOrNull(row.get("lesson_id"));
            if (lessonId == null) continue;
            Map<String, Object> lesson = lessonsById.computeIfAbsent(lessonId, ignored -> {
                Map<String, Object> value = new LinkedHashMap<>();
                value.put("slug", row.get("lesson_slug")); value.put("moduleSlug", row.get("module_slug"));
                value.put("sequence", row.get("sequence_no")); value.put("title", row.get("lesson_title"));
                value.put("summary", row.get("summary")); value.put("explanation", row.get("explanation_md"));
                value.put("reviewSummary", jsonValue(row.get("review_summary"), Map.of()));
                value.put("objectives", jsonValue(row.get("objectives"), List.of()));
                value.put("estimatedMinutes", row.get("estimated_minutes")); value.put("exercises", new ArrayList<>());
                return value;
            });
            if (row.get("exercise_slug") != null) {
                @SuppressWarnings("unchecked") List<Map<String, Object>> exercises = (List<Map<String, Object>>) lesson.get("exercises");
                Map<String, Object> exercise = new LinkedHashMap<>();
                exercise.put("slug", row.get("exercise_slug")); exercise.put("position", row.get("exercise_position"));
                exercise.put("interactionType", row.get("interaction_type")); exercise.put("prompt", row.get("prompt"));
                exercise.put("alternatives", jsonValue(row.get("alternatives"), List.of()));
                exercise.put("interactionData", jsonValue(row.get("interaction_data"), Map.of()));
                exercise.put("feedback", row.get("feedback")); exercise.put("editorialStatus", row.get("editorial_status"));
                exercises.add(exercise);
            }
        }
        List<Map<String, Object>> lessons = new ArrayList<>(lessonsById.values());
        Map<Long, List<Map<String, Object>>> phasesByLessonId = phaseProgress(slug, userId);
        Map<String, Long> lessonIdsBySlug = new HashMap<>();
        lessonsById.forEach((id, lesson) -> lessonIdsBySlug.put((String) lesson.get("slug"), id));
        for (Map<String, Object> lesson : lessons) lesson.put("phaseProgress", phasesByLessonId.getOrDefault(lessonIdsBySlug.get(lesson.get("slug")), List.of()));
        List<Map<String, Object>> modules = jdbc.queryForList("""
                SELECT m.slug,m.position,m.title,m.summary,count(DISTINCT l.id)::int AS lesson_count,count(DISTINCT e.id)::int AS exercise_count
                FROM agora_track_modules m JOIN agora_subject_tracks t ON t.id=m.track_id
                LEFT JOIN agora_lessons l ON l.module_id=m.id AND l.is_published=true
                LEFT JOIN agora_exercises e ON e.lesson_id=l.id AND (?='development' OR e.editorial_status='approved')
                WHERE t.slug=? AND m.is_published=true GROUP BY m.id ORDER BY m.position
                """, environment, slug).stream().map(row -> {
            Map<String, Object> module = new LinkedHashMap<>();
            module.put("slug", row.get("slug")); module.put("position", row.get("position"));
            module.put("title", row.get("title")); module.put("summary", row.get("summary"));
            module.put("lessonCount", row.get("lesson_count")); module.put("exerciseCount", row.get("exercise_count"));
            return module;
        }).toList();
        Map<String, Object> track = new LinkedHashMap<>();
        track.put("slug", first.get("slug")); track.put("name", first.get("name"));
        track.put("area", first.get("area_slug")); track.put("mentor", first.get("mentor_name")); track.put("color", first.get("accent_color"));
        return Map.of("track", track, "modules", modules, "lessons", lessons);
    }

    private Map<Long, List<Map<String, Object>>> phaseProgress(String slug, UUID userId) {
        List<Map<String, Object>> rows = jdbc.queryForList("""
                WITH lesson_exercises AS (
                  SELECT l.id AS lesson_id,l.slug AS lesson_slug,e.id AS exercise_id,e.slug AS exercise_slug,
                         COALESCE(NULLIF(e.interaction_data->>'phaseNo','')::int,1) AS phase_no,
                         NULLIF(e.interaction_data->>'phaseTitle','') AS phase_title
                  FROM agora_lessons l JOIN agora_subject_tracks t ON t.id=l.track_id
                  JOIN agora_exercises e ON e.lesson_id=l.id AND (?='development' OR e.editorial_status='approved')
                  WHERE t.slug=? AND l.is_published=true
                )
                SELECT le.lesson_id,le.phase_no,COALESCE(max(le.phase_title),'Fase '||le.phase_no::text) AS phase_title,
                       count(DISTINCT le.exercise_id)::int AS exercise_count,
                       count(DISTINCT le.exercise_id) FILTER (WHERE a.exercise_id IS NOT NULL)::int AS completed_exercise_count,
                       COALESCE(array_agg(DISTINCT le.exercise_slug) FILTER (WHERE a.exercise_id IS NOT NULL),ARRAY[]::text[]) AS completed_exercise_slugs
                FROM lesson_exercises le LEFT JOIN agora_exercise_attempts a ON a.exercise_id=le.exercise_id AND a.user_id=? AND a.is_correct=true
                GROUP BY le.lesson_id,le.phase_no ORDER BY le.lesson_id,le.phase_no
                """, environment, slug, userId);
        Map<Long, List<Map<String, Object>>> result = new HashMap<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> phase = new LinkedHashMap<>();
            phase.put("phaseNo", row.get("phase_no")); phase.put("phaseTitle", row.get("phase_title"));
            phase.put("exerciseCount", row.get("exercise_count")); phase.put("completedExerciseCount", row.get("completed_exercise_count"));
            phase.put("completedExerciseSlugs", arrayList(row.get("completed_exercise_slugs")));
            result.computeIfAbsent(((Number) row.get("lesson_id")).longValue(), ignored -> new ArrayList<>()).add(phase);
        }
        return result;
    }

    @PostMapping("/api/lessons/{slug}/answer")
    public Map<String, Object> answerLesson(@PathVariable String slug, @RequestBody Map<String, Object> body,
                                             HttpServletRequest request) {
        Map<String, Object> user = requireUser(request);
        String exerciseSlug = string(body.get("exerciseSlug"));
        String selectedKey = string(body.get("selectedKey"));
        Object rawResponseData = body.getOrDefault("responseData", Map.of());
        Number responseTime = body.get("responseTimeMs") instanceof Number n ? n : null;
        if (exerciseSlug == null || responseTime == null || responseTime.longValue() < 0 || responseTime.longValue() > 3_600_000 ||
                !(rawResponseData instanceof Map<?, ?>)) throw new ApiException(400, "Resposta inválida.");
        @SuppressWarnings("unchecked") Map<String, Object> responseData = (Map<String, Object>) rawResponseData;
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT e.id,e.correct_key,e.feedback,e.interaction_type,e.interaction_data,l.id AS lesson_id
                FROM agora_exercises e JOIN agora_lessons l ON l.id=e.lesson_id
                WHERE l.slug=? AND e.slug=? AND (?='development' OR e.editorial_status='approved')
                """, slug, exerciseSlug, environment);
        if (rows.isEmpty()) throw new ApiException(404, "Exercício não encontrado ou ainda não publicado.");
        Map<String, Object> exercise = rows.getFirst();
        Map<String, Object> interactionData = objectMap(jsonValue(exercise.get("interaction_data"), Map.of()));
        String correctKey = string(exercise.get("correct_key")).trim();
        String storedKey = selectedKey;
        boolean correct;
        if ("matching".equals(exercise.get("interaction_type"))) {
            Object pairs = interactionData.getOrDefault("pairs", List.of());
            Object matches = responseData.get("matches");
            correct = matchingCorrect(pairs, matches);
            storedKey = correct ? correctKey : ("A".equals(correctKey) ? "B" : "A");
        } else {
            if (selectedKey == null || !ALTERNATIVE.matcher(selectedKey).matches()) throw new ApiException(400, "Resposta inválida.");
            correct = selectedKey.equals(correctKey);
        }
        Integer attemptNo = jdbc.queryForObject("SELECT COALESCE(max(attempt_no),0)::int+1 FROM agora_exercise_attempts WHERE user_id=? AND exercise_id=?",
                Integer.class, user.get("id"), exercise.get("id"));
        jdbc.update("""
                INSERT INTO agora_exercise_attempts(user_id,exercise_id,attempt_no,selected_key,is_correct,response_data,response_time_ms)
                VALUES (?,?,?,?,?,?::jsonb,?)
                """, user.get("id"), exercise.get("id"), attemptNo, storedKey, correct, writeJson(responseData), responseTime.longValue());
        Map<String, Object> result = new LinkedHashMap<>(); result.put("correct", correct); result.put("feedback", exercise.get("feedback"));
        return result;
    }

    @PostMapping("/api/lessons/{slug}/complete")
    public ResponseEntity<?> completeLesson(@PathVariable String slug, HttpServletRequest request) {
        Map<String, Object> user = requireUser(request);
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT l.id,l.track_id,count(DISTINCT e.id)::int AS exercise_count,
                       count(DISTINCT e.id) FILTER (WHERE EXISTS (
                         SELECT 1 FROM agora_exercise_attempts a WHERE a.user_id=? AND a.exercise_id=e.id AND a.is_correct=true
                       ))::int AS correct_count
                FROM agora_lessons l LEFT JOIN agora_exercises e ON e.lesson_id=l.id AND (?='development' OR e.editorial_status='approved')
                WHERE l.slug=? GROUP BY l.id
                """, user.get("id"), environment, slug);
        if (rows.isEmpty()) throw new ApiException(404, "Aula não encontrada.");
        Map<String, Object> lesson = rows.getFirst();
        int exerciseCount = ((Number) lesson.get("exercise_count")).intValue();
        int correctCount = ((Number) lesson.get("correct_count")).intValue();
        if (exerciseCount == 0 || correctCount < exerciseCount) throw new ApiException(409, "Acerte todas as questões antes de concluir a tarefa.");
        int xp = 30;
        boolean awarded = Boolean.TRUE.equals(transactions.execute(status -> {
            List<UUID> inserted = jdbc.query("""
                    INSERT INTO agora_lesson_progress(user_id,lesson_id,status,best_score,attempts,xp_earned,started_at,completed_at,last_accessed_at)
                    SELECT ?,?,'completed',100,count(a.*),?,now(),now(),now()
                    FROM agora_exercises e JOIN agora_exercise_attempts a ON a.exercise_id=e.id
                    WHERE a.user_id=? AND e.lesson_id=?
                    ON CONFLICT(user_id,lesson_id) DO UPDATE SET status='completed',best_score=100,
                      attempts=excluded.attempts,xp_earned=greatest(agora_lesson_progress.xp_earned,excluded.xp_earned),
                      completed_at=COALESCE(agora_lesson_progress.completed_at,now()),last_accessed_at=now()
                    WHERE agora_lesson_progress.status <> 'completed'
                    RETURNING user_id
                    """, (rs, rowNum) -> rs.getObject(1, UUID.class), user.get("id"), lesson.get("id"), xp, user.get("id"), lesson.get("id"));
            if (inserted.isEmpty()) return false;
            jdbc.update("""
                    INSERT INTO agora_subject_progress(user_id,track_id,xp_total,lessons_completed,current_streak_days,longest_streak_days,last_study_date,updated_at)
                    VALUES (?,?,?,1,1,1,current_date,now())
                    ON CONFLICT(user_id,track_id) DO UPDATE SET xp_total=agora_subject_progress.xp_total+?,
                      lessons_completed=greatest(agora_subject_progress.lessons_completed,1),
                      current_streak_days=CASE WHEN agora_subject_progress.last_study_date=current_date THEN agora_subject_progress.current_streak_days
                        WHEN agora_subject_progress.last_study_date=current_date-1 THEN agora_subject_progress.current_streak_days+1 ELSE 1 END,
                      longest_streak_days=greatest(agora_subject_progress.longest_streak_days,
                        CASE WHEN agora_subject_progress.last_study_date=current_date-1 THEN agora_subject_progress.current_streak_days+1 ELSE 1 END),
                      last_study_date=current_date,updated_at=now()
                    """, user.get("id"), lesson.get("track_id"), xp, xp);
            jdbc.update("""
                    INSERT INTO agora_daily_activity(user_id,activity_date,minutes_studied,xp_earned,exercises_answered,goal_met)
                    VALUES (?,current_date,15,?,?,COALESCE((SELECT daily_goal_minutes FROM agora_user_profiles WHERE user_id=?),30)<=15)
                    ON CONFLICT(user_id,activity_date) DO UPDATE SET minutes_studied=agora_daily_activity.minutes_studied+15,
                      xp_earned=agora_daily_activity.xp_earned+excluded.xp_earned,
                      exercises_answered=agora_daily_activity.exercises_answered+excluded.exercises_answered,
                      goal_met=agora_daily_activity.minutes_studied+15 >= COALESCE((SELECT daily_goal_minutes FROM agora_user_profiles WHERE user_id=?),30)
                    """, user.get("id"), xp, exerciseCount, user.get("id"), user.get("id"));
            return true;
        }));
        if (!awarded) return ResponseEntity.ok(Map.of("ok", true, "xp", 0, "alreadyCompleted", true));
        return ResponseEntity.ok(Map.of("ok", true, "xp", xp));
    }

    @RequestMapping("/api/**")
    public ResponseEntity<?> unknownApi() {
        return json(HttpStatus.NOT_FOUND, Map.of("error", "Endpoint não encontrado."));
    }

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, Object>> handleApiException(ApiException error) {
        return json(HttpStatus.valueOf(error.status), Map.of("error", error.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception error) {
        String errorId = UUID.randomUUID().toString();
        log.error("Falha inesperada na API. errorId={} exception={}", errorId, error.getClass().getName(), error);
        return json(HttpStatus.INTERNAL_SERVER_ERROR, Map.of("error", "Ocorreu um erro no servidor.", "errorId", errorId));
    }

    private Map<String, Object> requireUser(HttpServletRequest request) {
        UUID userId = sessions.readSession(request);
        if (userId == null) throw new ApiException(401, "Entre na sua conta para continuar.");
        List<Map<String, Object>> users = jdbc.queryForList("SELECT id,email,display_name,role FROM agora_users WHERE id=? AND is_active=true", userId);
        if (users.isEmpty()) throw new ApiException(401, "Sessão inválida. Entre novamente.");
        return users.getFirst();
    }

    private void requireSessionSecret() {
        if (!sessions.configured()) throw new ApiException(503, "Configure SESSION_SECRET com uma chave aleatória de pelo menos 32 caracteres.");
    }

    private boolean isLoginRateLimited(String address) {
        String key = sessions.fingerprint(address == null ? "unknown" : address);
        Integer attempts = jdbc.queryForObject("SELECT COALESCE((SELECT attempts FROM agora_login_attempts WHERE client_key=? AND window_started_at >= now()-interval '15 minutes'),0)", Integer.class, key);
        return attempts != null && attempts >= LOGIN_LIMIT;
    }

    private void recordLoginFailure(String address) {
        String key = sessions.fingerprint(address == null ? "unknown" : address);
        jdbc.update("""
                INSERT INTO agora_login_attempts(client_key,window_started_at,attempts)
                VALUES (?,now(),1)
                ON CONFLICT(client_key) DO UPDATE SET
                  window_started_at=CASE WHEN agora_login_attempts.window_started_at < now()-interval '15 minutes' THEN now() ELSE agora_login_attempts.window_started_at END,
                  attempts=CASE WHEN agora_login_attempts.window_started_at < now()-interval '15 minutes' THEN 1 ELSE agora_login_attempts.attempts+1 END
                """, key);
        if (ThreadLocalRandom.current().nextInt(128) == 0)
            jdbc.update("DELETE FROM agora_login_attempts WHERE window_started_at < now()-interval '1 day'");
    }

    private boolean validEmail(String email) { return email != null && email.length() <= 254 && EMAIL.matcher(email).matches(); }
    private static String string(Object value) { return value instanceof String s ? s : null; }
    private static UUID uuid(Object value) { return value instanceof UUID id ? id : UUID.fromString(value.toString()); }
    private static Long numberOrNull(Object value) { return value instanceof Number number ? number.longValue() : null; }

    private String writeJson(Object value) {
        try { return mapper.writeValueAsString(value); }
        catch (Exception error) { throw new IllegalArgumentException("Não foi possível preparar os dados JSON.", error); }
    }

    private Object jsonValue(Object value, Object fallback) {
        if (value == null) return fallback;
        if (value instanceof PGobject pg) value = pg.getValue();
        if (!(value instanceof String json)) return value;
        try { return mapper.readValue(json, Object.class); }
        catch (Exception error) { return fallback; }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> objectMap(Object value) { return value instanceof Map<?, ?> ? (Map<String, Object>) value : Map.of(); }

    private Map<String, Object> normalizeRow(Map<String, Object> row, Set<String> jsonFields) {
        Map<String, Object> normalized = new LinkedHashMap<>();
        row.forEach((key, value) -> normalized.put(key, jsonFields.contains(key) ? jsonValue(value, List.of()) : value));
        return normalized;
    }

    private List<?> arrayList(Object value) {
        if (value == null) return List.of();
        try {
            Object array = value instanceof java.sql.Array sqlArray ? sqlArray.getArray() : value;
            if (array instanceof List<?> list) return list;
            if (array.getClass().isArray()) {
                List<Object> list = new ArrayList<>();
                for (int i = 0; i < Array.getLength(array); i++) list.add(Array.get(array, i));
                return list;
            }
        } catch (SQLException ignored) { }
        return List.of();
    }

    private boolean matchingCorrect(Object expectedValue, Object submittedValue) {
        if (!(expectedValue instanceof List<?> expected) || !(submittedValue instanceof List<?> submitted) || expected.size() != submitted.size()) return false;
        Set<Object> lefts = new HashSet<>(); Set<Object> rights = new HashSet<>();
        for (Object expectedPairValue : expected) {
            Map<String, Object> expectedPair = objectMap(expectedPairValue);
            boolean found = false;
            for (Object submittedPairValue : submitted) {
                Map<String, Object> submittedPair = objectMap(submittedPairValue);
                if (Objects.equals(expectedPair.get("left"), submittedPair.get("left")) && Objects.equals(expectedPair.get("right"), submittedPair.get("right"))) {
                    found = true; break;
                }
            }
            if (!found) return false;
        }
        for (Object pairValue : submitted) {
            Map<String, Object> pair = objectMap(pairValue);
            lefts.add(pair.get("left")); rights.add(pair.get("right"));
        }
        return lefts.size() == expected.size() && rights.size() == expected.size();
    }

    private ResponseEntity<Map<String, Object>> json(HttpStatus status, Map<String, Object> body) {
        return ResponseEntity.status(status).contentType(MediaType.APPLICATION_JSON).body(body);
    }

    private static final class ApiException extends RuntimeException {
        final int status;
        ApiException(int status, String message) { super(message); this.status = status; }
    }
}
