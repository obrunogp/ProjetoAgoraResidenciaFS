
    const MENTORS_INFO = [
      { key: "socrates", label: "Sócrates" },
      { key: "platao", label: "Platão" },
      { key: "aristoteles", label: "Aristóteles" },
      { key: "pitagoras", label: "Pitágoras" },
      { key: "diogenes", label: "Diógenes" }
    ];

    function getMentorAvatar(type, size = 72) {
      if (type === "robert-hooke") return `<img class="mentor-avatar-image" src="./assets/robert-hooke.png" alt="Robert Hooke" title="Robert Hooke" style="height:${size}px;width:auto;object-fit:contain">`;
      const foundIndex = MENTORS_INFO.findIndex(mentor => mentor.key === type);
      const mentorIndex = foundIndex < 0 ? 0 : foundIndex;
      const mentor = MENTORS_INFO[mentorIndex];
      const positions = [0, 25, 50, 75, 100];
      return `<span class="mentor-avatar" role="img" aria-label="${mentor.label}" title="${mentor.label}" style="--avatar-size:${size}px; --avatar-position:${positions[mentorIndex] ?? 0}%"></span>`;
    }

    // DADOS DAS MATÉRIAS (ENEM SEM REDAÇÃO)
    const SUBJECTS = {
      matematica: {
        title: "Matemática e suas Tecnologias", short: "Matemática", color: "#7C3AED",
        subtopics: ["Álgebra", "Geometria", "Porcentagem", "Estatística"], mentorKey: "pitagoras", mentorName: "Pitágoras",
        speech: "\"Tudo no universo pode ser explicado pelos números! Vamos dominar o ENEM casa por casa.\"",
        nodes: [
          { title: "Regra de Três Simples", type: "lesson", intro: "Com três valores conhecidos, encontramos o quarto facilmente.", explain: "1. Agrupe grandezas iguais.<br>2. Veja se são diretamente ou inversamente proporcionais.", tip: "💡 Dica: Se uma sobe e a outra desce, inverta a fração!", question: "Uma impressora imprime 60 páginas em 3 min. Quantas imprimirá em 8 min?", options: ["120 páginas", "160 páginas", "180 páginas"], correct: 1 },
          { title: "Porcentagem no Dia a Dia", type: "lesson", intro: "Descontos e gráficos no ENEM quase sempre pedem porcentagem!", explain: "10% = divida por 10. Para aumentar 20%, multiplique por <b>1,20</b>.", tip: "💡 Dica: Desconto de 20% + aumento de 20% não volta ao valor inicial!", question: "Um livro custa R$ 50 e teve 20% de desconto. Qual o novo preço?", options: ["R$ 30,00", "R$ 40,00", "R$ 45,00"], correct: 1 },
          { title: "Geometria Plana: Áreas", type: "lesson", intro: "Calcular área de terrenos e pisos aparece todo ano!", explain: "Retângulo: <code>base × altura</code> | Triângulo: <code>(base × altura) / 2</code>", tip: "💡 Dica: Confira se as medidas estão na mesma unidade.", question: "Qual a área de um triângulo com 10 m de base e 6 m de altura?", options: ["60 m²", "30 m²", "16 m²"], correct: 1 },
          { title: "Baú do Diógenes (+50 XP)", type: "chest", intro: "Desafio bônus com Diógenes!", explain: "Razão é uma divisão entre dois números.", tip: "🎁 Acerte para ganhar +50 XP!", question: "Em uma turma com 15 meninas e 10 meninos, qual a razão de meninos para o total?", options: ["10/25 (ou 2/5)", "10/15", "15/10"], correct: 0 },
          { title: "Função do 1º Grau", type: "lesson", intro: "Tarifa de táxi e planos de celular usam f(x) = ax + b.", explain: "<b>b</b> é o valor fixo; <b>a</b> é a taxa variável.", tip: "💡 Dica: O gráfico é sempre uma reta!", question: "App cobra R$ 4 fixos + R$ 2 por km. Quanto custa 5 km?", options: ["R$ 10", "R$ 14", "R$ 22"], correct: 1 },
          { title: "Média, Moda e Mediana", type: "lesson", intro: "Estatística garante pontos preciosos!", explain: "Mediana é o termo do meio com a lista em ordem!", tip: "💡 Dica: Sempre ordene os números antes.", question: "Qual é a mediana de: 8, 2, 5?", options: ["2", "5", "8"], correct: 1 },
          { title: "Probabilidade Básica", type: "lesson", intro: "Mede a chance de um evento acontecer!", explain: "<code>P = Casos favoráveis / Total de casos</code>", tip: "💡 Dica: Fica sempre entre 0% e 100%.", question: "Jogando um dado (1 a 6), qual a chance de sair par?", options: ["1/6", "3/6 (50%)", "2/6"], correct: 1 },
          { title: "Desafio Final: Matemática", type: "trophy", intro: "Chegamos ao centro da espiral!", explain: "Revisão dos pilares de Matemática Básica.", tip: "🏆 Complete para ganhar o troféu!", question: "Se 20% de um número é 40, qual é esse número?", options: ["100", "200", "400"], correct: 1 }
        ]
      },
      natureza: {
        title: "Ciências da Natureza", short: "Natureza", color: "#22C55E",
        subtopics: ["Biologia", "Física", "Química", "Ecologia"], mentorKey: "aristoteles", mentorName: "Aristóteles",
        speech: "\"Observar a natureza é o começo da sabedoria! Vamos explorar Biologia, Física e Química.\"",
        nodes: [
          { title: "Ecologia e Cadeia Alimentar", type: "lesson", intro: "Tema nº 1 de Biologia no ENEM!", explain: "Produtores → Consumidores → Decompositores.", tip: "💡 Dica: A energia diminui ao subir de nível.", question: "Quem transforma energia solar em matéria orgânica?", options: ["Decompositores", "Produtores", "Consumidores"], correct: 1 },
          { title: "Leis de Newton", type: "lesson", intro: "Movimento e forças do dia a dia.", explain: "1ª Lei: Inércia | 2ª Lei: F=m·a | 3ª Lei: Ação e Reação.", tip: "💡 Dica: Cinto de segurança evita os efeitos da Inércia!", question: "Ao frear o ônibus, o corpo vai para frente pela:", options: ["Inércia", "Gravidade", "Falta de massa"], correct: 0 },
          { title: "pH: Ácidos e Bases", type: "lesson", intro: "Química cobra acidez de solo e chuva ácida!", explain: "pH &lt; 7: Ácido | pH = 7: Neutro | pH &gt; 7: Básico.", tip: "💡 Dica: Calcário neutraliza solo ácido.", question: "Uma solução com pH 3 é:", options: ["Neutra", "Ácida", "Básica"], correct: 1 },
          { title: "Baú do Diógenes (+50 XP)", type: "chest", intro: "Bônus de Natureza!", explain: "Mudanças de estado físico da água.", tip: "🎁 +50 XP esperando!", question: "Água líquida virando vapor no varal chama-se:", options: ["Condensação", "Evaporação", "Fusão"], correct: 1 },
          { title: "Potência Elétrica", type: "lesson", intro: "Conta de luz e chuveiro elétrico.", explain: "<code>Energia (kWh) = Potência (kW) × Tempo (h)</code>", tip: "💡 Dica: Menor resistência gera maior potência.", question: "Aparelho de 2 kW por 3 horas consome:", options: ["5 kWh", "6 kWh", "1,5 kWh"], correct: 1 },
          { title: "Fotossíntese", type: "lesson", intro: "Equilíbrio de O₂ e CO₂.", explain: "Absorve CO₂ + água + luz e libera O₂.", tip: "💡 Dica: Plantas respiram 24h por dia!", question: "Qual gás é liberado na fotossíntese?", options: ["Oxigênio (O₂)", "Metano", "Hélio"], correct: 0 },
          { title: "Separação de Misturas", type: "lesson", intro: "Tratamento de água e reciclagem.", explain: "Filtração separa sólido de líquido.", tip: "💡 Dica: Decantação separa água e óleo.", question: "Melhor método para separar água e areia:", options: ["Filtração", "Destilação", "Sublimação"], correct: 0 },
          { title: "Desafio Final: Natureza", type: "trophy", intro: "Última casa de Natureza!", explain: "Revisão completa de Biologia, Física e Química.", tip: "🏆 Conquiste o troféu!", question: "Aumento do efeito estufa liga-se ao excesso de:", options: ["CO₂", "Hélio", "Argônio"], correct: 0 }
        ]
      },
      humanas: {
        title: "Ciências Humanas", short: "Humanas", color: "#84A92C",
        subtopics: ["História", "Geografia", "Filosofia", "Sociologia"], mentorKey: "socrates", mentorName: "Sócrates",
        speech: "\"Fazer boas perguntas é metade da resposta! Vamos pensar História, Geografia e Filosofia.\"",
        nodes: [
          { title: "Democracia na Grécia", type: "lesson", intro: "A Ágora era o centro do debate em Atenas!", explain: "Democracia direta, restrita a homens livres atenienses.", tip: "💡 Dica: Mulheres, escravizados e estrangeiros não votavam.", question: "A democracia ateniense era:", options: ["Direta, mas restrita", "Universal", "Indireta"], correct: 0 },
          { title: "Revolução Industrial", type: "lesson", intro: "Máquinas mudaram trabalho e cidades.", explain: "Iniciada na Inglaterra (séc. XVIII).", tip: "💡 Dica: Trouxe forte urbanização.", question: "País pioneiro da 1ª Revolução Industrial:", options: ["França", "Inglaterra", "Brasil"], correct: 1 },
          { title: "Globalização e Redes", type: "lesson", intro: "Mundo conectado em tempo real.", explain: "Encurtou distâncias via internet e transportes.", tip: "💡 Dica: Meio técnico-científico-informacional.", question: "Principal motor da comunicação instantânea atual:", options: ["Internet e telecomunicações", "Navegação a vela", "Telégrafo"], correct: 0 },
          { title: "Baú do Diógenes (+50 XP)", type: "chest", intro: "Bônus sociológico!", explain: "Etnocentrismo julga outras culturas pelos próprios padrões.", tip: "🎁 +50 XP bônus!", question: "O oposto do etnocentrismo é o:", options: ["Relativismo cultural", "Absolutismo", "Determinismo"], correct: 0 },
          { title: "Era Vargas", type: "lesson", intro: "Moldou leis trabalhistas no Brasil.", explain: "CLT (1943), voto feminino (1932), Estado Novo.", tip: "💡 Dica: O rádio fortaleceu o trabalhismo.", question: "Documento que consolidou direitos trabalhistas em 1943:", options: ["AI-5", "CLT", "Plano Real"], correct: 1 },
          { title: "Iluminismo e Razão", type: "lesson", intro: "Século das Luzes contra o absolutismo.", explain: "Montesquieu propôs os 3 poderes.", tip: "💡 Dica: Está na Constituição brasileira!", question: "Quem propôs os 3 poderes?", options: ["Montesquieu", "Maquiavel", "Hobbes"], correct: 0 },
          { title: "Biomas Brasileiros", type: "lesson", intro: "Geografia física essencial no ENEM.", explain: "Caatinga é exclusivamente brasileira.", tip: "💡 Dica: Cerrado é a 'caixa d'água' do Brasil.", question: "Bioma exclusivo do Brasil e semiárido:", options: ["Pantanal", "Caatinga", "Pampa"], correct: 1 },
          { title: "Desafio Final: Humanas", type: "trophy", intro: "Última casa de Humanas!", explain: "Conexão entre História, Geografia e Filosofia.", tip: "🏆 Conquiste o troféu!", question: "Quem dizia 'Só sei que nada sei'?", options: ["Sócrates", "Descartes", "Marx"], correct: 0 }
        ]
      },
      linguagens: {
        title: "Linguagens e Códigos", short: "Linguagens", color: "#3B82F6",
        subtopics: ["Português", "Literatura", "Artes", "Interpretação"], mentorKey: "platao", mentorName: "Platão",
        speech: "\"As palavras dão forma às ideias! Vamos explorar interpretação, literatura e artes.\"",
        nodes: [
          { title: "Funções da Linguagem", type: "lesson", intro: "Todo texto tem uma intenção comunicativa.", explain: "Referencial: informar | Conativa: convencer.", tip: "💡 Dica: Propagandas usam função conativa!", question: "'Beba água, cuide da saúde!' usa qual função?", options: ["Fática", "Conativa", "Metalinguística"], correct: 1 },
          { title: "Figuras de Linguagem", type: "lesson", intro: "Sentidos figurados em músicas e poemas.", explain: "Metáfora: comparação implícita | Hipérbole: exagero.", tip: "💡 Dica: 'Morrendo de sede' é hipérbole.", question: "'Aquele jogador é um leão' é:", options: ["Metáfora", "Eufemismo", "Onomatopeia"], correct: 0 },
          { title: "Variação Linguística", type: "lesson", intro: "A língua se adapta à região e contexto.", explain: "Combater preconceito linguístico é regra no ENEM.", tip: "💡 Dica: O foco é adequação ao contexto.", question: "Mandioca / aipim / macaxeira é variação:", options: ["Histórica", "Regional", "Técnica"], correct: 1 },
          { title: "Baú do Diógenes (+50 XP)", type: "chest", intro: "Desafio relâmpago!", explain: "Intertextualidade: diálogo entre textos.", tip: "🎁 +50 XP bônus!", question: "Propaganda que recria quadro famoso faz:", options: ["Intertextualidade", "Ambiguidade", "Pleonasmo"], correct: 0 },
          { title: "Semana de 22 (Modernismo)", type: "lesson", intro: "Rompeu padrões rígidos europeus.", explain: "Valorizou cultura nacional e fala cotidiana.", tip: "💡 Dica: Oswald e Mário de Andrade.", question: "Ano da Semana de Arte Moderna:", options: ["1889", "1922", "1964"], correct: 1 },
          { title: "Textos Multimodais", type: "lesson", intro: "Memes, charges e infográficos.", explain: "Misturam texto verbal e imagem.", tip: "💡 Dica: Leia sempre a fonte e a legenda!", question: "Textos com imagem + palavra são:", options: ["Multimodais", "Monossilábicos", "Arcaicos"], correct: 0 },
          { title: "Coesão Textual", type: "lesson", intro: "Conectivos ligam ideias com clareza.", explain: "Oposição: mas, porém | Conclusão: portanto.", tip: "💡 Dica: 'Portanto' sempre conclui.", question: "Conectivo de conclusão:", options: ["Portanto", "Todavia", "Embora"], correct: 0 },
          { title: "Desafio Final: Linguagens", type: "trophy", intro: "Última casa da espiral!", explain: "Atenção ao comando da questão garante acertos.", tip: "🏆 Complete para ganhar o troféu!", question: "Movimento que valorizou a fala cotidiana:", options: ["Parnasianismo", "Modernismo", "Barroco"], correct: 1 }
        ]
      }
    };

    const BADGES = [
      { id: "first", icon: "start.svg", title: "Primeiro Passo", desc: "Complete 1 lição", check: s => totalCompleted(s) >= 1 },
      { id: "chest", icon: "chest.svg", title: "Caçador de Baús", desc: "Acumule 170+ XP", check: s => s.xp >= 170 },
      { id: "meta", icon: "check.svg", title: "Meta Batida", desc: "Atinja a meta diária", check: s => s.todayMins >= s.goalMins },
      { id: "polymath", icon: "brain.svg", title: "Sábio da Ágora", desc: "Estude 2 áreas", check: s => Object.values(s.unlockedIndex).filter(v => v > 0).length >= 2 }
    ];

    const SUBJECT_CATALOG = [
      { title:"Matemática", area:"matematica", category:"Matemática", mentorKey:"pitagoras", mentorName:"Pitágoras", color:"#7C3AED", icon:"📐" },
      { title:"Biologia", area:"natureza", category:"Natureza", mentorKey:"aristoteles", mentorName:"Aristóteles", color:"#22A65A", icon:"🌿" },
      { title:"Física", area:"natureza", category:"Natureza", mentorKey:"arquimedes", mentorName:"Arquimedes", color:"#0794C8", icon:"⚡" },
      { title:"Química", area:"natureza", category:"Natureza", mentorKey:"democrito", mentorName:"Demócrito", color:"#E52F7A", icon:"⚗️" },
      { title:"História", area:"humanas", category:"Humanas", mentorKey:"herodoto", mentorName:"Heródoto", color:"#E58500", icon:"🏛️" },
      { title:"Geografia", area:"humanas", category:"Humanas", mentorKey:"eratostenes", mentorName:"Eratóstenes", color:"#109C91", icon:"🌍" },
      { title:"Filosofia", area:"humanas", category:"Humanas", mentorKey:"socrates", mentorName:"Sócrates", color:"#84A92C", icon:"💭" },
      { title:"Sociologia", area:"humanas", category:"Humanas", mentorKey:"diogenes", mentorName:"Diógenes", color:"#F05A16", icon:"🏺" },
      { title:"Português", area:"linguagens", category:"Linguagens", mentorKey:"platao", mentorName:"Platão", color:"#2764E8", icon:"📘" },
      { title:"Literatura & Artes", area:"linguagens", category:"Linguagens", mentorKey:"homero", mentorName:"Homero", color:"#6150E8", icon:"🎭" },
      { title:"Inglês / Espanhol", area:"linguagens", category:"Linguagens", mentorKey:"hipatia", mentorName:"Hipátia", color:"#DF2451", icon:"🌐" }
    ];
    let activeSubjectFilter = "Todas";

    const state = {
      loggedIn: false,
      authMode: "login",
      registrationFlow: false,
      name: "Estudante ENEM",
      avatarCustomization: {
        styleVersion: 2,
        gender: "m",
        hairStyle: "ondulado",
        hairColor: "original",
        skinColor: "original",
        outfit: "epoca"
      },
      goalMins: 30,
      days: ["Seg", "Ter", "Qua", "Qui", "Sex"],
      currentSubject: "matematica",
      currentTrackSlug: "biologia",
      xp: 120,
      streak: 1,
      todayMins: 0,
      todayDone: false,
      unlockedIndex: { matematica: 0, natureza: 0, humanas: 0, linguagens: 0 },
      activeNodeIndex: 0,
      apiUser: null,
      dbTracks: null,
      dbTracksLoaded: false,
      currentDbTrack: null,
      dbTrackModules: [],
      dbTrackLessons: [],
      dbLesson: null,
      dbAnswerStartedAt: 0,
      dbExerciseIndex: 0,
      dbMatchingMatches: {},
      dbMatchingSelectedLeft: null,
      dbMatchingRightItems: []
    };
    let selectedQuizOption = null;
    const PROGRESS_STORAGE_KEY = "agora-study-progress-v1";
    function progressStorageKey() {
      return state.apiUser?.id ? `${PROGRESS_STORAGE_KEY}:${state.apiUser.id}` : PROGRESS_STORAGE_KEY;
    }

    function resetAccountLocalProgress() {
      state.unlockedIndex = { matematica: 0, natureza: 0, humanas: 0, linguagens: 0 };
      state.activeNodeIndex = 0;
      state.todayMins = 0;
      state.todayDone = false;
      state.streak = 0;
      state.xp = 0;
      state.databaseCompletedLessons = 0;
      state.databaseTotalLessons = 0;
      state.dbTracks = null;
      state.dbTracksLoaded = false;
    }

    async function apiRequest(path, options = {}) {
      const response = await fetch(path, {
        credentials: "same-origin",
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}) }
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Não foi possível falar com o servidor da Ágora.");
      return payload;
    }

    function setAuthFeedback(message = "") {
      const el = document.getElementById("auth-feedback");
      if (!el) return;
      el.textContent = message;
      el.style.display = message ? "block" : "none";
    }

    async function loadDatabaseTracks() {
      try {
        const data = await apiRequest("/api/tracks");
        state.dbTracks = data.tracks;
        state.dbTracksLoaded = true;
        renderSubjectFilters();
        renderSubjectCards();
        return true;
      } catch (error) {
        state.dbTracks = null;
        state.dbTracksLoaded = true;
        return false;
      }
    }

    async function syncDatabaseProfile() {
      if (!state.apiUser) return;
      await apiRequest("/api/profile", {
        method: "PUT",
        body: JSON.stringify({
          displayName: state.name,
          dailyGoalMinutes: state.goalMins,
          preferredDays: state.days,
          avatarKey: JSON.stringify(state.avatarCustomization)
        })
      });
    }

    async function restoreDatabaseProfile() {
      const data = await apiRequest("/api/me");
      const user = data.user;
      state.apiUser = user;
      state.loggedIn = true;
      state.name = user.display_name;
      state.goalMins = user.daily_goal_minutes || 30;
      state.days = Array.isArray(user.preferred_days) ? user.preferred_days : state.days;
      state.xp = Number(user.xp_total || 0);
      state.streak = Number(user.streak || 0);
      state.todayMins = Number(user.today_minutes || 0);
      state.todayDone = state.todayMins >= state.goalMins;
      state.databaseCompletedLessons = Number(user.completed_lessons || 0);
      state.databaseTotalLessons = Number(user.total_lessons || 0);
      try { if (user.avatar_key) state.avatarCustomization = { ...state.avatarCustomization, ...JSON.parse(user.avatar_key) }; } catch {}
      if (state.avatarCustomization.styleVersion !== 2) {
        state.avatarCustomization = { ...state.avatarCustomization, ...DEFAULT_AVATAR_CUSTOMIZATION };
        syncDatabaseProfile().catch(() => {});
      }
      saveProgress();
    }

    function localDateKey(date = new Date()) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }

    function restoreProgress() {
      try {
        const saved = JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || "null");
        if (!saved || typeof saved !== "object") return;
        Object.assign(state, saved, {
          unlockedIndex: { ...state.unlockedIndex, ...(saved.unlockedIndex || {}) },
          days: Array.isArray(saved.days) ? saved.days : state.days,
          avatarCustomization: { ...state.avatarCustomization, ...(saved.avatarCustomization || {}) }
        });
        if (state.avatarCustomization.styleVersion !== 2) {
          state.avatarCustomization = { ...state.avatarCustomization, ...DEFAULT_AVATAR_CUSTOMIZATION };
          saveProgress();
        }
        const today = localDateKey();
        if (saved.lastStudyDate && saved.lastStudyDate !== today) {
          const previous = new Date(`${saved.lastStudyDate}T00:00:00`);
          const elapsedDays = Math.floor((new Date(`${today}T00:00:00`) - previous) / 86400000);
          state.todayMins = 0;
          state.todayDone = false;
          if (elapsedDays > 1) state.streak = 0;
        }
        state.lastStudyDate = today;
      } catch (error) {
        // O protótipo continua funcionando mesmo em navegadores sem armazenamento local.
      }
    }

    function saveProgress() {
      try {
        state.lastStudyDate = localDateKey();
        localStorage.setItem(progressStorageKey(), JSON.stringify(state));
      } catch (error) {
        // O armazenamento é opcional para a demonstração.
      }
    }

    const ALL_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    function totalCompleted(s = state) {
      return Object.values(s.unlockedIndex).reduce((acc, v) => acc + v, 0);
    }

    // =========================================================
    // INICIALIZAÇÃO + ESPIRAL DA TELA INICIAL (ESTILO IMAGEM 4)
    // =========================================================
    let activeStudyTrack = null;
    window.addEventListener("DOMContentLoaded", async () => {
      updateThemeToggle();
      renderSubjectTicker();
      restoreProgress();
      document.getElementById("login-mentor-svg").innerHTML = getMentorAvatar("socrates", 66);
      document.getElementById("avatar-goal").innerHTML = getMentorAvatar("socrates", 64);
      document.getElementById("avatar-days").innerHTML = getMentorAvatar("diogenes", 64);
      renderAvatarCreator();
      updateDaysSummary();
      document.getElementById("screen-enem").appendChild(document.getElementById("hub-tab-enem"));
      if (state.loggedIn) {
        try {
          await restoreDatabaseProfile();
          await loadDatabaseTracks();
          openHub("subjects");
        } catch {
          state.loggedIn = false;
          state.apiUser = null;
          saveProgress();
        }
      }
    });

    function renderSubjectTicker() {
      const track = document.getElementById("landing-subject-track");
      if (!track) return;
      const makeGroup = (decorative = false) => `
        <div class="landing-subject-group"${decorative ? ' aria-hidden="true" inert' : ''}>
          ${SUBJECT_CATALOG.map(subject => `<button type="button"${decorative ? '' : ` aria-label="Abrir ${subject.title}" onclick="openSubjectTrail('${subject.area}')"`}>${subject.title}</button>`).join("")}
        </div>`;
      track.innerHTML = `${makeGroup()}${makeGroup(true)}`;
    }

    function drawHeroSpiral() {
      const svg = document.getElementById("hero-spiral-svg");
      if (!svg) return;
      const cx = 260, cy = 250;
      const pts = [];
      const steps = 160;
      const startAngle = Math.PI * 0.92;
      const endAngle = Math.PI * 5.0;

      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const a = startAngle + t * (endAngle - startAngle);
        const r = 195 * (1 - t * 0.80);
        pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
      }

      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

      // Pontos coloridos ao longo da espiral como na imagem
      const markers = [
        { idx: 8, type: "dot", color: "#4AB38F" },
        { idx: 18, type: "dot", color: "#F4BD4F" },
        { idx: 28, type: "dot", color: "#A78BFA" },
        { idx: 38, type: "dot", color: "#FF6149" },
        { idx: 49, type: "dot", color: "#F4BD4F" },
        { idx: 60, type: "dot", color: "#4DA8DA" },
        { idx: 70, type: "dot", color: "#4AB38F" },
        { idx: 81, type: "dot", color: "#A78BFA" },
        { idx: 92, type: "dot", color: "#FF6149" },
        { idx: 103, type: "dot", color: "#F4BD4F" },
        { idx: 118, type: "dot", color: "#4DA8DA" },
        { idx: 132, type: "dot", color: "#A78BFA" },
        { idx: 146, type: "dot", color: "#FF6149" }
      ];

      let content = `
        <circle cx="${cx}" cy="${cy}" r="228" fill="#EEF2EE"/>
        <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="28" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#D5DDD8" stroke-width="1.8" stroke-dasharray="4 5" stroke-linecap="round"/>
      `;

      markers.forEach(m => {
        const p = pts[m.idx];
        content += `<circle cx="${p.x}" cy="${p.y}" r="11" fill="${m.color}"/>`;
      });

      // Ícone Play verde (esquerda)
      const pPlay = pts[0];
      content += `
        <g transform="translate(${pPlay.x}, ${pPlay.y})">
          <image href="./assets/icons/start.svg" x="-20" y="-20" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>
        </g>
      `;

      // Ícone Lâmpada (topo interno)
      const pBulb = pts[124];
      content += `
        <g transform="translate(${pBulb.x}, ${pBulb.y})">
          <circle cx="0" cy="0" r="16" fill="#D5DDD9" stroke="white" stroke-width="2.5"/>
          <image href="./assets/icons/bulb.svg" x="-12" y="-12" width="24" height="24" preserveAspectRatio="xMidYMid meet"/>
        </g>
      `;

      // Ícone Baú (direita interna)
      const pChest = pts[65];
      content += `
        <g transform="translate(${pChest.x - 32}, ${pChest.y + 10})">
          <circle cx="0" cy="0" r="18" fill="#EAE3D5" stroke="white" stroke-width="2.5"/>
          <image href="./assets/icons/chest.svg" x="-14" y="-14" width="28" height="28" preserveAspectRatio="xMidYMid meet"/>
        </g>
      `;

      // Centro "+"
      content += `
        <g transform="translate(${cx}, ${cy})">
          <circle cx="0" cy="0" r="24" fill="#FFF9E6" stroke="#F6C344" stroke-width="2.5"/>
          <image href="./assets/icons/brain.svg" x="-18" y="-18" width="36" height="36" preserveAspectRatio="xMidYMid meet"/>
        </g>
      `;

      svg.innerHTML = content;
    }

    // =========================================================
    // NAVEGAÇÃO & LOGIN
    // =========================================================
    function goToScreen(name) {
      saveProgress();
      document.body.classList.toggle("trail-open", name === "trail");
      document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
      document.getElementById(`screen-${name}`).classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
      updateNavbar();
      if (name === "days") updateDaysSummary();
      if (name === "hub") renderHub();
      if (name === "subjects-public") renderPublicSubjects();
      if (name === "enem") document.getElementById("hub-tab-enem").style.display = "block";
      if (name === "trail") renderTrailScreen();
      if (name === "avatar-setup") renderAvatarCreator();
    }

    function scrollToLanding(id) {
      if (!document.getElementById("screen-home").classList.contains("active")) goToScreen("home");
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }

    function updateNavbar() {
      const nav = document.getElementById("nav-default");
      const inApp = document.getElementById("screen-hub").classList.contains("active") ||
                    document.getElementById("screen-trail").classList.contains("active") ||
                    document.getElementById("screen-enem").classList.contains("active");
      if (inApp) {
        nav.innerHTML = `
          ${themeToggleMarkup()}
          <button class="nav-hub-btn" onclick="openHub('subjects')">🏠 Hub do Aluno</button>
          <button class="nav-link" onclick="openAccount()">Conta</button>
        `;
      } else {
        nav.innerHTML = `
          ${themeToggleMarkup()}
          <button class="nav-link nav-hide-mobile" onclick="scrollToLanding('landing-subjects')">Disciplinas</button>
          <button class="nav-link nav-hide-mobile" onclick="scrollToLanding('landing-proposal')">Nossa proposta</button>
          <button class="nav-cta" onclick="goToScreen('login')">Conta</button>
        `;
      }
    }

    async function openAccount() {
      if (!state.loggedIn) { goToScreen('login'); return; }
      try {
        const { user } = await apiRequest('/api/me');
        document.getElementById('account-name-value').textContent = user.display_name || '';
        document.getElementById('account-email-value').textContent = user.email || '';
        document.getElementById('account-name-input').value = user.display_name || '';
        document.getElementById('account-email-input').value = user.email || '';
        document.getElementById('account-current-password').value = '';
        document.getElementById('account-feedback').textContent = '';
        cancelAccountEdit('name'); cancelAccountEdit('email');
        goToScreen('account');
      } catch (error) { alert(error.message); }
    }

    function editAccountField(field) {
      document.getElementById(`account-${field}-editor`).hidden = false;
      document.getElementById(`account-${field}-input`).focus();
    }

    function cancelAccountEdit(field) {
      const editor = document.getElementById(`account-${field}-editor`);
      if (editor) editor.hidden = true;
      if (field === 'email') document.getElementById('account-current-password').value = '';
    }

    async function saveAccountField(field) {
      const feedback = document.getElementById('account-feedback');
      const button = document.querySelector(`#account-${field}-editor .btn-primary`);
      button.disabled = true;
      feedback.textContent = '';
      try {
        const name = field === 'name' ? document.getElementById('account-name-input').value.trim() : document.getElementById('account-name-value').textContent;
        const email = field === 'email' ? document.getElementById('account-email-input').value.trim() : document.getElementById('account-email-value').textContent;
        const result = await apiRequest('/api/account', { method: 'PUT', body: JSON.stringify({
          displayName: name,
          email,
          currentPassword: field === 'email' ? document.getElementById('account-current-password').value : null
        }) });
        state.name = result.displayName;
        state.apiUser.display_name = result.displayName;
        state.apiUser.email = result.email;
        document.getElementById('account-name-value').textContent = result.displayName;
        document.getElementById('account-email-value').textContent = result.email;
        document.getElementById('account-name-input').value = result.displayName;
        document.getElementById('account-email-input').value = result.email;
        document.getElementById('account-current-password').value = '';
        cancelAccountEdit(field);
        renderHub();
        feedback.textContent = field === 'name' ? 'Nome atualizado.' : 'E-mail atualizado.';
      } catch (error) { feedback.textContent = error.message; }
      finally { button.disabled = false; }
    }

    async function logout() {
      try { await apiRequest('/api/auth/logout', { method: 'POST' }); }
      catch (error) { alert(error.message); return; }
      state.loggedIn = false;
      state.apiUser = null;
      goToScreen('home');
    }

    function themeToggleMarkup() {
      const dark = document.documentElement.dataset.theme === "dark";
      return `<button class="theme-toggle" id="theme-toggle" type="button" onclick="toggleTheme()" aria-label="${dark ? "Ativar modo claro" : "Ativar modo escuro"}" aria-pressed="${dark}"><span aria-hidden="true">${dark ? "☀️" : "🌙"}</span> ${dark ? "Tema claro" : "Tema escuro"}</button>`;
    }

    function updateThemeToggle() {
      const button = document.getElementById("theme-toggle");
      if (!button) return;
      const dark = document.documentElement.dataset.theme === "dark";
      button.innerHTML = `<span aria-hidden="true">${dark ? "☀️" : "🌙"}</span> ${dark ? "Tema claro" : "Tema escuro"}`;
      button.setAttribute("aria-label", dark ? "Ativar modo claro" : "Ativar modo escuro");
      button.setAttribute("aria-pressed", String(dark));
    }

    function toggleTheme() {
      const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
      try { localStorage.setItem("agora-theme", nextTheme); } catch {}
      updateThemeToggle();
    }

    function openInfoModal() {
      document.getElementById("info-modal").classList.add("open");
    }

    function startRegistration() {
      state.registrationFlow = true;
      state.apiUser = null;
      state.loggedIn = false;
      state.name = "Estudante ENEM";
      state.goalMins = 30;
      state.days = ["Seg", "Ter", "Qua", "Qui", "Sex"];
      state.avatarCustomization = { ...DEFAULT_AVATAR_CUSTOMIZATION };
      document.querySelectorAll("#screen-goal .option-card").forEach(card => {
        const mins = Number(card.getAttribute("onclick")?.match(/selectGoal\((\d+)/)?.[1]);
        card.classList.toggle("selected", mins === state.goalMins);
      });
      document.querySelectorAll("#days-container .day-pill").forEach(button => button.classList.toggle("selected", state.days.includes(button.textContent.trim())));
      updateDaysSummary();
      switchAuthMode("register");
      goToScreen("goal");
    }

    function startLogin() {
      switchAuthMode("login");
      goToScreen("login");
    }

    function showPublicSubjects() {
      goToScreen("subjects-public");
    }

    function renderPublicSubjects() {
      const descriptions = {
        "Matemática":"Números, funções, geometria, estatística e resolução de problemas.",
        "Biologia":"Vida, ecologia, células e processos que conectam os seres vivos.",
        "Física":"Movimento, energia, eletricidade e fenômenos do cotidiano.",
        "Química":"Matéria, transformações, substâncias e suas aplicações.",
        "História":"Sociedades, acontecimentos e processos que formaram o mundo atual.",
        "Geografia":"Território, paisagem, população, ambiente e relações globais.",
        "Filosofia":"Ideias, argumentos e perguntas fundamentais sobre a vida em sociedade.",
        "Sociologia":"Cultura, relações sociais, cidadania e organização da sociedade.",
        "Português":"Leitura, interpretação, gramática e usos da língua.",
        "Literatura & Artes":"Obras, movimentos artísticos e formas de expressão cultural.",
        "Inglês / Espanhol":"Leitura e interpretação de textos em língua estrangeira."
      };
      document.getElementById("public-subjects-grid").innerHTML = SUBJECT_CATALOG.map(item => `
        <article class="public-subject-card" style="--subject-color:${item.color};">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
            <span style="font-size:1.8rem;" aria-hidden="true">${item.icon}</span>
            <div><span class="subject-card-area" style="background:${item.color};">${item.category}</span><h2>${escapeHTML(item.title)}</h2></div>
          </div>
          <p>${descriptions[item.title]}</p>
          <p style="margin-top:12px;font-weight:700;">Mentor: ${escapeHTML(item.mentorName)}</p>
        </article>`).join("");
    }

    function switchAuthMode(mode) {
      state.authMode = mode;
      document.getElementById("auth-tab-login").classList.toggle("active", mode === "login");
      document.getElementById("auth-tab-register").classList.toggle("active", mode === "register");
      document.getElementById("register-name-group").style.display = mode === "register" ? "block" : "none";
      document.getElementById("auth-submit-btn").textContent = mode === "register" ? "Criar conta e ir ao Hub →" : "Entrar no Hub do Aluno →";
    }

    function continueAfterPlanning() {
      if (state.registrationFlow) {
        document.getElementById("login-name-input").value = "";
        document.getElementById("login-email-input").value = "";
        document.getElementById("login-password-input").value = "";
        switchAuthMode("register");
        goToScreen("login");
        return;
      }
      goToScreen("profile-setup");
    }

    async function handleLoginSubmit(e) {
      e.preventDefault();
      setAuthFeedback("");
      const email = document.getElementById("login-email-input").value.trim();
      const password = document.getElementById("login-password-input").value;
      try {
        if (state.authMode === "register") {
          const displayName = document.getElementById("login-name-input").value.trim();
          const data = await apiRequest("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, displayName }) });
          state.apiUser = data.user;
          state.loggedIn = true;
          state.name = data.user.display_name;
          resetAccountLocalProgress();
          document.getElementById("setup-name-input").value = state.name;
          document.getElementById("avatar-preview-name-input").value = state.name;
          state.registrationFlow = false;
          saveProgress();
          enterAvatarEditor("onboarding");
        } else {
          await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
          state.apiUser = null;
          resetAccountLocalProgress();
          await restoreDatabaseProfile();
          await loadDatabaseTracks();
          openHub("subjects");
        }
      } catch (error) {
        setAuthFeedback(error.message);
      }
    }

    // =========================================================
    // ONBOARDING & HUB
    // =========================================================
    function selectGoal(mins, el) {
      state.goalMins = mins;
      saveProgress();
      document.querySelectorAll("#screen-goal .option-card").forEach(c => c.classList.remove("selected"));
      el.classList.add("selected");
    }

    function toggleDay(btn) {
      btn.classList.toggle("selected");
      state.days = Array.from(document.querySelectorAll("#days-container .day-pill.selected")).map(b => b.textContent);
      saveProgress();
      updateDaysSummary();
    }

    function updateDaysSummary() {
      const count = state.days.length;
      const summary = document.getElementById("days-summary");
      const nextBtn = document.getElementById("btn-days-next");
      if (count === 0) {
        summary.textContent = "⚠️ Escolha pelo menos 1 dia na semana.";
        summary.style.background = "#FEF2F2"; summary.style.borderColor = "#FECACA"; summary.style.color = "#991B1B";
        nextBtn.disabled = true;
      } else {
        summary.textContent = `✨ Meta definida: ${count} ${count === 1 ? 'dia' : 'dias'}/semana • ${state.goalMins} min/dia`;
        summary.style.background = "#F0FDF4"; summary.style.borderColor = "#BBF7D0"; summary.style.color = "#166534";
        nextBtn.disabled = false;
      }
    }

    async function finishOnboarding() {
      if (!state.apiUser) {
        startRegistration();
        return;
      }
      const inputVal = document.getElementById("setup-name-input").value.trim();
      if (inputVal) state.name = inputVal;
      state.loggedIn = true;
      if (state.apiUser) {
        try { await syncDatabaseProfile(); }
        catch (error) { setAuthFeedback(error.message); return; }
      }
      saveProgress();
      await loadDatabaseTracks();
      openHub("subjects");
    }

    const AVATAR_GENDERS = [
      { value: "m", label: "Masculino" },
      { value: "f", label: "Feminino" }
    ];
    const AVATAR_HAIR_STYLES = [
      { value: "ondulado", label: "Ondulado longo" },
      { value: "liso", label: "Liso longo" },
      { value: "curto", label: "Curto" },
      { value: "cacheado", label: "Cacheado volumoso" },
      { value: "coque", label: "Coque" },
      { value: "trancas", label: "Tranças" }
    ];
    const AVATAR_HAIR_COLORS = [
      { value: "original", label: "Castanho", swatch: "#70452F" },
      { value: "#2a2320", label: "Preto" },
      { value: "#d9a441", label: "Loiro" },
      { value: "#b5532a", label: "Ruivo" },
      { value: "#9c9a98", label: "Grisalho" }
    ];
    const AVATAR_SKIN_TONES = [
      { value: "#fbdcc0", label: "Claro" },
      { value: "original", label: "Claro médio", swatch: "#f4b985" },
      { value: "#e0a878", label: "Médio" },
      { value: "#b9764a", label: "Médio escuro" },
      { value: "#8a5233", label: "Escuro" },
      { value: "#5a3320", label: "Retinto" }
    ];
    const AVATAR_OUTFITS = [
      { value: "jaleco", label: "Jaleco de cientista" },
      { value: "epoca", label: "Casaca de época" },
      { value: "casual", label: "Moletom casual" }
    ];
    const DEFAULT_AVATAR_CUSTOMIZATION = {
      styleVersion: 2, gender: "m", hairStyle: "ondulado", hairColor: "original",
      skinColor: "original", outfit: "epoca"
    };
    const avatarImageCache = new Map();
    const avatarRenderedCache = new Map();

    function normalizeAvatarCustomization() {
      const avatar = state.avatarCustomization || {};
      const normalizeField = (field, options) => {
        if (!options.some(option => option.value === avatar[field])) {
          avatar[field] = DEFAULT_AVATAR_CUSTOMIZATION[field];
        }
      };
      normalizeField("gender", AVATAR_GENDERS);
      normalizeField("hairStyle", AVATAR_HAIR_STYLES);
      normalizeField("hairColor", AVATAR_HAIR_COLORS);
      normalizeField("skinColor", AVATAR_SKIN_TONES);
      normalizeField("outfit", AVATAR_OUTFITS);
      avatar.styleVersion = 2;
      state.avatarCustomization = avatar;
      return avatar;
    }

    function avatarOptionsMarkup(options, current, field, swatches = false) {
      return options.map(option => `
        <button type="button" class="avatar-option ${current === option.value ? "selected" : ""} ${swatches ? "swatch-option" : ""}"
          aria-pressed="${current === option.value}" onclick="setAvatarChoice('${field}','${option.value}')">
          ${swatches ? `<span class="color-swatch" style="background:${option.swatch || option.value}"></span>` : ""}${option.label}
        </button>
      `).join("");
    }

    let avatarEditorReturn = "onboarding";

    function avatarOptionsMarkup(options, current, field, swatches = false) {
      return options.map(option => `
        <button type="button" class="avatar-option ${current === option.value ? "selected" : ""} ${swatches ? "swatch-option" : ""}"
          aria-pressed="${current === option.value}" onclick="setAvatarChoice('${field}','${option.value}')">
          ${swatches ? `<span class="color-swatch" style="background:${option.swatch || option.value}"></span>` : ""}${option.label}
        </button>
      `).join("");
    }

    function avatarRgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), light = (max + min) / 2;
      let hue = 0, saturation = 0;
      if (max !== min) {
        const delta = max - min;
        saturation = light > .5 ? delta / (2 - max - min) : delta / (max + min);
        hue = max === r ? (g - b) / delta + (g < b ? 6 : 0) : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
        hue *= 60;
      }
      return [hue, saturation, light];
    }

    function avatarHexToHsl(hex) {
      const value = parseInt(hex.slice(1), 16);
      return avatarRgbToHsl(value >> 16, value >> 8 & 255, value & 255);
    }

    function avatarHslToRgb(hue, saturation, light) {
      hue /= 360;
      const channel = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      if (!saturation) return [light * 255, light * 255, light * 255];
      const q = light < .5 ? light * (1 + saturation) : light + saturation - light * saturation;
      const p = 2 * light - q;
      return [channel(p, q, hue + 1/3) * 255, channel(p, q, hue) * 255, channel(p, q, hue - 1/3) * 255];
    }

    function loadAvatarModel(key) {
      if (!avatarImageCache.has(key)) {
        avatarImageCache.set(key, new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error(`Não foi possível carregar o avatar ${key}.`));
          image.src = `./assets/avatar-models/${key}.png`;
        }));
      }
      return avatarImageCache.get(key);
    }

    async function colorizedAvatarDataUrl() {
      const avatar = state.avatarCustomization;
      const model = `${avatar.gender}-${avatar.hairStyle}-${avatar.outfit}`;
      const cacheKey = `${model}|${avatar.hairColor}|${avatar.skinColor}`;
      if (!avatarRenderedCache.has(cacheKey)) {
        avatarRenderedCache.set(cacheKey, loadAvatarModel(model).then(image => {
          try {
          const canvas = document.createElement("canvas");
          canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
          const context = canvas.getContext("2d", { willReadFrequently: true });
          context.drawImage(image, 0, 0);
          const frame = context.getImageData(0, 0, canvas.width, canvas.height);
          const pixels = frame.data, count = canvas.width * canvas.height;
          const skinMask = new Uint8Array(count), hairMask = new Uint8Array(count);
          for (let i = 0; i < count; i++) {
            const alpha = pixels[i * 4 + 3];
            if (alpha < 200) continue;
            const [h, sat, light] = avatarRgbToHsl(pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]);
            const y = Math.floor(i / canvas.width);
            if (h >= 6 && h <= 30 && sat > .3 && light > .52 && light < .88) skinMask[i] = 1;
            if (y < canvas.height * .5 && h >= 5 && h <= 32 && sat > .12 && light < .45 && light > .12) hairMask[i] = 1;
          }
          const labels = new Int32Array(count), queue = new Int32Array(count);
          let largestSize = 0, largestId = 0, componentId = 0;
          for (let i = 0; i < count; i++) {
            if (!hairMask[i] || labels[i]) continue;
            componentId++;
            let head = 0, tail = 0; queue[tail++] = i; labels[i] = componentId;
            while (head < tail) {
              const current = queue[head++], x = current % canvas.width, y = Math.floor(current / canvas.width);
              const neighbors = [x > 0 ? current - 1 : -1, x < canvas.width - 1 ? current + 1 : -1,
                y > 0 ? current - canvas.width : -1, y < canvas.height - 1 ? current + canvas.width : -1];
              for (const neighbor of neighbors) if (neighbor >= 0 && hairMask[neighbor] && !labels[neighbor]) {
                labels[neighbor] = componentId; queue[tail++] = neighbor;
              }
            }
            if (tail > largestSize) { largestSize = tail; largestId = componentId; }
          }
          const skinTarget = avatar.skinColor === "original" ? null : avatarHexToHsl(avatar.skinColor);
          const hairTarget = avatar.hairColor === "original" ? null : avatarHexToHsl(avatar.hairColor);
          if (skinTarget || hairTarget) {
            for (let i = 0; i < count; i++) {
              let target = null, baseline = .78, lightness;
              if (skinTarget && skinMask[i]) { target = skinTarget; baseline = .78; }
              else if (hairTarget && labels[i] === largestId) { target = hairTarget; baseline = .3; }
              if (!target) continue;
              lightness = avatarRgbToHsl(pixels[i*4], pixels[i*4+1], pixels[i*4+2])[2];
              const rgb = avatarHslToRgb(target[0], target[1], Math.max(.04, Math.min(.97, target[2] + (lightness - baseline) * .95)));
              pixels[i*4] = rgb[0]; pixels[i*4+1] = rgb[1]; pixels[i*4+2] = rgb[2];
            }
            context.putImageData(frame, 0, 0);
          }
          return canvas.toDataURL("image/png");
          } catch (error) {
            // Safari pode bloquear a leitura do canvas quando a página é aberta via file://.
            // A imagem original ainda é exibida e as opções de modelo continuam funcionando.
            console.warn("Colorização do avatar indisponível; usando a imagem original.", error);
            return image.src;
          }
        }).catch(error => {
          avatarRenderedCache.delete(cacheKey);
          throw error;
        }));
      }
      return avatarRenderedCache.get(cacheKey);
    }

    function renderAvatarArt(container, size) {
      if (!container) return;
      const renderKey = `${Date.now()}-${Math.random()}`;
      container.dataset.avatarRenderKey = renderKey;
      container.replaceChildren();
      colorizedAvatarDataUrl().then(source => {
        if (container.dataset.avatarRenderKey !== renderKey) return;
        const image = document.createElement("img");
        image.className = "avatar-art-image";
        image.src = source;
        image.alt = "Avatar personalizado";
        image.style.width = `${size}px`;
        image.style.height = `${Math.round(size * 190 / 150)}px`;
        container.append(image);
      }).catch(error => console.error(error));
    }

    function renderAvatarCreator() {
      const custom = normalizeAvatarCustomization();
      if (!custom) return;
      const groups = [
        ["avatar-gender-options", AVATAR_GENDERS, "gender", false],
        ["avatar-outfit-options", AVATAR_OUTFITS, "outfit", false],
        ["avatar-hair-options", AVATAR_HAIR_STYLES, "hairStyle", false],
        ["avatar-hair-color-options", AVATAR_HAIR_COLORS, "hairColor", true],
        ["avatar-skin-options", AVATAR_SKIN_TONES, "skinColor", true]
      ];
      groups.forEach(([id, options, field, swatches]) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = avatarOptionsMarkup(options, custom[field], field, swatches);
      });
      renderAvatarArt(document.getElementById("custom-avatar-preview"), 224);
      renderAvatarArt(document.getElementById("profile-custom-avatar-art"), 70);
      renderAvatarArt(document.getElementById("hub-avatar"), 66);
      const name = document.getElementById("setup-name-input")?.value.trim() || state.name || "Seu avatar";
      const previewName = document.getElementById("avatar-preview-name-input");
      if (previewName && document.activeElement !== previewName) previewName.value = name;
      const isProfileEdit = avatarEditorReturn === "profile";
      const label = document.getElementById("avatar-step-label");
      if (label) label.textContent = isProfileEdit ? "Personalização" : "4 de 4";
      const saveButton = document.getElementById("avatar-save-button");
      if (saveButton) saveButton.textContent = isProfileEdit ? "Salvar avatar →" : "Concluir";
    }

    function updateAvatarName(value) {
      state.name = value.slice(0, 16);
      const onboardingName = document.getElementById("setup-name-input");
      const profileName = document.getElementById("profile-name-input");
      if (onboardingName) onboardingName.value = state.name;
      if (profileName) profileName.value = state.name;
      saveProgress();
    }

    function setAvatarChoice(field, value) {
      const custom = normalizeAvatarCustomization();
      custom[field] = value;
      custom.styleVersion = 2;
      saveProgress();
      renderAvatarCreator();
    }

    function randomizeAvatar() {
      const custom = normalizeAvatarCustomization();
      const choices = [
        ["gender", AVATAR_GENDERS], ["outfit", AVATAR_OUTFITS],
        ["hairStyle", AVATAR_HAIR_STYLES], ["hairColor", AVATAR_HAIR_COLORS],
        ["skinColor", AVATAR_SKIN_TONES]
      ];
      choices.forEach(([field, options]) => {
        custom[field] = options[Math.floor(Math.random() * options.length)].value;
      });
      custom.styleVersion = 2;
      saveProgress();
      renderAvatarCreator();
    }

    function enterAvatarEditor(from = "onboarding") {
      if (from === "onboarding") {
        const inputVal = document.getElementById("setup-name-input").value.trim();
        if (inputVal) state.name = inputVal;
      }
      avatarEditorReturn = from;
      goToScreen("avatar-setup");
    }

    function leaveAvatarEditor() {
      if (avatarEditorReturn === "profile") openHub("profile");
      else goToScreen("profile-setup");
    }

    async function saveCreatedAvatar() {
      if (avatarEditorReturn === "profile") {
        try { await syncDatabaseProfile(); }
        catch (error) { setAuthFeedback(error.message); return; }
        saveProgress();
        openHub("profile");
      } else {
        await finishOnboarding();
      }
    }

    function openHub(tab = "subjects") {
      if (!state.loggedIn || !state.apiUser) {
        goToScreen("login");
        return;
      }
      goToScreen("hub");
      switchHubTab(tab);
      if (tab === "subjects") loadDatabaseTracks();
    }

    function switchHubTab(tab) {
      document.getElementById("hub-tab-subjects").style.display = tab === "subjects" ? "block" : "none";
      document.getElementById("hub-tab-profile").style.display = tab === "profile" ? "block" : "none";
      document.getElementById("hub-tab-daily").style.display = tab === "daily" ? "block" : "none";
      document.getElementById("tab-btn-subjects").classList.toggle("active", tab === "subjects");
      document.getElementById("tab-btn-profile").classList.toggle("active", tab === "profile");
      document.getElementById("tab-btn-daily").classList.toggle("active", tab === "daily");
      if(tab === "daily") loadDailyChallenge();
    }

    let dailyChallenge=null,dailyIndex=0,dailyCorrect=0;
    async function loadDailyChallenge(){try{dailyChallenge=await apiRequest('/api/daily-challenge');document.getElementById('daily-start').hidden=dailyChallenge.completed;document.getElementById('daily-result').hidden=!dailyChallenge.completed;if(dailyChallenge.completed){dailyCorrect=dailyChallenge.answers.filter(a=>a.is_correct).length;document.getElementById('daily-score').textContent=`${dailyCorrect}/5 acertos · ${Math.round(dailyCorrect/5*100)}% de aproveitamento`;document.getElementById('daily-xp').textContent=dailyChallenge.rewarded?'Recompensa diária já recebida.':'';document.getElementById('daily-mascot').textContent=dailyCorrect>=4?'🎉':'🏛️';}else if(dailyChallenge.answers.length){dailyIndex=dailyChallenge.answers.length;dailyCorrect=dailyChallenge.answers.filter(a=>a.is_correct).length;document.getElementById('daily-start').textContent='Continuar desafio';}}catch(e){document.getElementById('daily-description').textContent=e.message;}}
    async function startDaily(){try{dailyChallenge=await apiRequest('/api/daily-challenge');dailyIndex=dailyChallenge.answers.length;dailyCorrect=dailyChallenge.answers.filter(a=>a.is_correct).length;document.getElementById('daily-start').hidden=true;document.getElementById('daily-game').hidden=false;showDailyQuestion();}catch(e){alert(e.message);}}
    function showDailyQuestion(){const q=dailyChallenge?.questions?.[dailyIndex];if(!q){document.getElementById('daily-game').hidden=true;document.getElementById('daily-result').hidden=false;loadDailyChallenge();return;}document.getElementById('daily-count').textContent=`${dailyIndex+1}/5`;document.getElementById('daily-progress').style.width=`${dailyIndex*20}%`;document.getElementById('daily-topic').textContent=`${q.subject_slug} · ${q.topic} · ${q.difficulty}`;document.getElementById('daily-statement').textContent=q.statement;document.getElementById('daily-feedback').textContent='';document.getElementById('daily-feedback').hidden=true;const choices=document.getElementById('daily-choices');choices.hidden=false;choices.querySelectorAll('button').forEach(button=>button.disabled=false);document.getElementById('daily-next').hidden=true;}
    async function answerDaily(answer){const q=dailyChallenge.questions[dailyIndex];const choices=document.getElementById('daily-choices');const buttons=[...choices.querySelectorAll('button')];buttons.forEach(button=>button.disabled=true);const timeout=setTimeout(()=>buttons.forEach(button=>button.disabled=false),10000);try{const r=await apiRequest('/api/daily-challenge/answer',{method:'POST',body:JSON.stringify({questionId:q.id,answer})});clearTimeout(timeout);dailyCorrect+=r.correct?1:0;choices.hidden=true;const feedback=document.getElementById('daily-feedback');feedback.hidden=false;feedback.textContent=`${r.correct?'✅ Correto!':'💡 Vamos aprender:'} ${r.explanation}`;document.getElementById('daily-progress').style.width=`${r.answered*20}%`;document.getElementById('daily-next').hidden=false;document.getElementById('daily-next').textContent=r.finished?'Ver resultado →':'Próxima afirmação →';if(r.xp){state.xp+=r.xp;document.getElementById('daily-xp').textContent=`Você ganhou ${r.xp} XP!`;document.getElementById('hub-xp').textContent=state.xp;}}catch(e){clearTimeout(timeout);buttons.forEach(button=>button.disabled=false);alert(e.message);}}
    async function nextDaily(){const next=document.getElementById('daily-next');next.disabled=true;try{dailyChallenge=await apiRequest('/api/daily-challenge');dailyCorrect=dailyChallenge.answers.filter(answer=>answer.is_correct).length;dailyIndex=dailyChallenge.answers.length;if(dailyChallenge.completed){document.getElementById('daily-game').hidden=true;document.getElementById('daily-result').hidden=false;document.getElementById('daily-score').textContent=`${dailyCorrect}/5 · ${Math.round(dailyCorrect/5*100)}% de aproveitamento`;document.getElementById('daily-mascot').textContent=dailyCorrect>=4?'🎉':'🏛️';document.getElementById('daily-start').hidden=true;return;}showDailyQuestion();}catch(e){alert(e.message);}finally{next.disabled=false;}}

    function openEnemPractice() {
      const panel = document.getElementById("hub-tab-enem");
      panel.style.display = "block";
      goToScreen("enem");
      loadEnemFilters();
      document.getElementById("enem-question-content").innerHTML = '<p style="color:var(--navy-soft);">Prepare uma questão para começar.</p>';
      document.getElementById("enem-load-button").textContent = "Começar prática →";
      document.getElementById("enem-load-button").hidden = false;
      document.getElementById("enem-answer-button").hidden = true;
    }

    function closeEnemPractice() {
      document.getElementById("hub-tab-enem").style.display = "none";
      goToScreen("hub");
    }

    let currentEnemQuestion = null;
    let selectedEnemAlternative = null;
    let enemQuestionAnswered = false;
    async function loadEnemFilters() {
      const select = document.getElementById("enem-year-filter");
      if (select.dataset.loaded) return;
      try {
        const { years } = await apiRequest("/api/enem/filters");
        select.innerHTML = '<option value="">Todos os anos</option>' + years.map(year => `<option value="${year}">${year}</option>`).join("");
        select.dataset.loaded = "true";
      } catch (error) { document.getElementById("enem-question-content").innerHTML = `<p class="enem-feedback" style="background:#fff2f0;color:#9f2d28;">${escapeHTML(error.message)}</p>`; }
    }

    function formatEnemText(value) {
      return String(value || "").split(/(!\[[^\]]*\]\(https:\/\/[^)]+\))/g).map(part => {
        const image = part.match(/^!\[([^\]]*)\]\((https:\/\/[^)]+)\)$/);
        if (image) return `<img src="${escapeHTML(image[2])}" alt="${escapeHTML(image[1])}" style="display:block;max-width:100%;height:auto;margin:16px auto;border-radius:14px;">`;
        return escapeHTML(part).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
      }).join("");
    }

    async function loadEnemQuestion() {
      const button = document.getElementById("enem-load-button");
      button.disabled = true;
      button.hidden = false;
      selectedEnemAlternative = null;
      enemQuestionAnswered = false;
      document.getElementById("enem-answer-button").disabled = true;
      document.getElementById("enem-answer-button").hidden = true;
      try {
        const params = new URLSearchParams();
        const area = document.getElementById("enem-area-filter").value;
        const year = document.getElementById("enem-year-filter").value;
        if (area) params.set("area", area);
        if (year) params.set("year", year);
        const { question } = await apiRequest(`/api/enem/questions/random?${params}`);
        currentEnemQuestion = question;
        document.getElementById("enem-question-content").innerHTML = `
          <div class="enem-meta">${escapeHTML(question.area_name || "ENEM")} · ${question.exam_year} · Questão ${question.question_index}</div>
          ${question.context ? `<div class="enem-context">${formatEnemText(question.context)}</div>` : ""}
          ${(question.media || []).map(src => `<img src="${escapeHTML(src)}" alt="Imagem da questão" style="display:block;max-width:100%;height:auto;margin:16px auto;border-radius:14px;">`).join("")}
          <div class="enem-statement">${formatEnemText(question.statement)}</div>
          <div class="enem-alternatives">${question.alternatives.map(item => `<button class="enem-alternative" data-letter="${escapeHTML(item.letter)}" onclick="selectEnemAlternative(this)"><span class="enem-letter">${escapeHTML(item.letter)}</span><span>${formatEnemText(item.body)}</span></button>`).join("")}</div>
          <div id="enem-feedback" class="enem-feedback" hidden></div>
          <a class="enem-source" href="${escapeHTML(question.source_url)}" target="_blank" rel="noopener noreferrer">Ver fonte da questão ↗</a>`;
        button.hidden = true;
        document.getElementById("enem-answer-button").hidden = false;
      } catch (error) {
        button.hidden = false;
        document.getElementById("enem-question-content").innerHTML = `<p class="enem-feedback" style="background:#fff2f0;color:#9f2d28;">${escapeHTML(error.message)}</p>`;
      } finally { button.disabled = false; }
    }

    function selectEnemAlternative(button) {
      if (enemQuestionAnswered) return;
      selectedEnemAlternative = button.dataset.letter;
      document.querySelectorAll(".enem-alternative").forEach(option => option.classList.toggle("selected", option === button));
      document.getElementById("enem-answer-button").disabled = false;
    }

    async function answerEnemQuestion() {
      if (!currentEnemQuestion || !selectedEnemAlternative || enemQuestionAnswered) return;
      const result = await apiRequest(`/api/enem/questions/${currentEnemQuestion.id}/answer`, { method:"POST", body:JSON.stringify({ alternative:selectedEnemAlternative }) });
      enemQuestionAnswered = true;
      document.querySelectorAll(".enem-alternative").forEach(option => {
        if (option.dataset.letter === result.correctAlternative) option.classList.add("correct");
        else if (option.dataset.letter === selectedEnemAlternative) option.classList.add("incorrect");
      });
      const feedback = document.getElementById("enem-feedback");
      feedback.hidden = false;
      feedback.style.background = result.correct ? "#effaf1" : "#fff2f0";
      feedback.style.color = result.correct ? "#216b37" : "#9f2d28";
      feedback.textContent = result.correct ? "Resposta correta! Muito bem." : `A alternativa correta é ${result.correctAlternative}. Revise a questão e tente a próxima.`;
      document.getElementById("enem-answer-button").disabled = true;
      document.getElementById("enem-answer-button").hidden = true;
      const nextButton = document.getElementById("enem-load-button");
      nextButton.textContent = "Próxima questão →";
      nextButton.hidden = false;
    }

    function renderHub() {
      renderAvatarArt(document.getElementById("hub-avatar"), 66);
      document.getElementById("hub-greeting").textContent = `Olá, ${state.name}!`;
      document.getElementById("hub-xp").textContent = state.xp;

      const level = Math.floor(state.xp / 100);
      const titles = ["Aprendiz da Ágora", "Explorador de Atenas", "Estrategista ENEM", "Filósofo Mestre"];
      document.getElementById("hub-level-label").textContent = `${titles[Math.min(titles.length - 1, Math.max(0, level - 1))]} • Nível ${level}`;

      const todayIndex = new Date().getDay();
      document.getElementById("hub-streak-val").textContent = state.streak;
      document.getElementById("hub-days-badge").textContent = `${state.days.length} dias/sem`;

      document.getElementById("hub-streak-calendar").innerHTML = ALL_DAYS.map((d, idx) => {
        const isPlanned = state.days.includes(d);
        const isToday = idx === todayIndex;
        const isDone = isToday && state.todayDone;
        let cls = "", icon = "star.svg";
        if (isDone) { cls = "done"; icon = "flame.svg"; }
        else if (isPlanned) { cls = "planned"; icon = isToday ? "bulb.svg" : "star.svg"; }
        return `<div class="streak-day ${cls}">${d}<span class="status-dot"><img src="./assets/icons/${icon}" alt=""></span></div>`;
      }).join("");

      document.getElementById("hub-today-mins").textContent = state.todayMins;
      document.getElementById("hub-goal-mins").textContent = state.goalMins;
      const todayPct = Math.min(100, Math.round((state.todayMins / state.goalMins) * 100));
      document.getElementById("hub-today-bar").style.width = `${todayPct}%`;
      document.getElementById("hub-today-status").innerHTML = todayPct >= 100
        ? `<img class="icon-inline" src="./assets/icons/check.svg" alt=""> Meta batida!`
        : `${todayPct}%`;

      const doneCount = state.apiUser ? Number(state.databaseCompletedLessons || 0) : totalCompleted();
      const totalLessons = state.apiUser ? Number(state.databaseTotalLessons || 0) : 32;
      const overallPct = totalLessons ? Math.min(100, Math.round((doneCount / totalLessons) * 100)) : 0;
      document.getElementById("hub-total-done").textContent = doneCount;
      document.getElementById("hub-total-lessons").textContent = totalLessons;
      document.getElementById("hub-overall-pct").textContent = `${overallPct}%`;
      document.getElementById("hub-overall-bar").style.width = `${overallPct}%`;

      renderSubjectFilters();
      renderSubjectCards();

      if (!state.dbTracksLoaded) loadDatabaseTracks();

      renderProfileTab();
    }

    function databaseCategory(area) {
      return ({
        "matematica": "Matemática",
        "ciencias-natureza": "Natureza",
        "ciencias-humanas": "Humanas",
        "linguagens": "Linguagens"
      })[area] || "Humanas";
    }

    function areaIcon(area) {
      return ({ "matematica": "📐", "ciencias-natureza": "🌿", "ciencias-humanas": "🏛️", "linguagens": "📘" })[area] || "📚";
    }

    function mentorSlug(name) {
      const slugs = { "Pitágoras": "pitagoras", "Aristóteles": "aristoteles", "Robert Hooke": "robert-hooke", "Arquimedes": "arquimedes", "Demócrito": "democrito", "Heródoto": "herodoto", "Eratóstenes": "eratostenes", "Sócrates": "socrates", "Diógenes": "diogenes", "Platão": "platao", "Homero": "homero", "Hipátia": "hipatia" };
      return slugs[name] || "socrates";
    }

    function trackMentorName(track) {
      return track?.slug === "biologia" ? "Robert Hooke" : (track?.mentor || track?.mentor_name);
    }

    function escapeHTML(value) {
      return String(value ?? "").replace(/[&<>\"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[ch]);
    }

    function databaseMarkdown(value) {
      return escapeHTML(value).split(/\n\s*\n/).map(paragraph => `<p>${paragraph.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>")}</p>`).join("");
    }

    function renderLessonReviewSummary(summary) {
      const sections = Array.isArray(summary?.sections) ? summary.sections : [];
      if (!sections.length) return "";
      const index = Math.max(0, Math.min(Number(state.dbReviewPartIndex || 0), sections.length - 1));
      const section = sections[index];
      return `<p class="review-summary-eyebrow">${escapeHTML(summary.eyebrow || "GUIA DE REVISÃO")}</p>
        <p class="review-summary-intro">${escapeHTML(summary.intro || "")}</p>
        <div class="review-summary-part-progress" role="img" aria-label="Parte ${index + 1} de ${sections.length}">${sections.map((_, partIndex) => `<span class="${partIndex <= index ? "active" : ""}"></span>`).join("")}</div>
        <div class="review-summary-sections"><article class="review-summary-section"><h3>${index + 1}. ${escapeHTML(section.title)}</h3><p>${escapeHTML(section.text)}</p>${section.takeaway ? `<div class="review-summary-takeaway">Ponto-chave: ${escapeHTML(section.takeaway)}</div>` : ""}</article></div>
        ${summary.reminder && index === sections.length - 1 ? `<p class="review-summary-reminder">${escapeHTML(summary.reminder)}</p>` : ""}`;
    }

    function updateReviewSection() {
      const summary = state.dbLesson?.reviewSummary;
      const sections = Array.isArray(summary?.sections) ? summary.sections : [];
      if (!sections.length) return;
      const index = Math.max(0, Math.min(Number(state.dbReviewPartIndex || 0), sections.length - 1));
      state.dbReviewPartIndex = index;
      document.getElementById("lesson-review-summary").innerHTML = renderLessonReviewSummary(summary);
      document.getElementById("lesson-progress").style.width = `${Math.round(((index + 1) / sections.length) * 100)}%`;
      document.getElementById("btn-review-previous").hidden = index === 0;
      document.getElementById("btn-start-lesson").textContent = index === sections.length - 1 ? "Começar questões →" : "Próxima parte →";
    }

    function moveReviewSection(direction) {
      const sections = state.dbLesson?.reviewSummary?.sections;
      if (!Array.isArray(sections) || !sections.length) return;
      state.dbReviewPartIndex = Math.max(0, Math.min(sections.length - 1, Number(state.dbReviewPartIndex || 0) + direction));
      updateReviewSection();
      document.getElementById("lesson-intro-stage").scrollTop = 0;
    }

    function handleLessonPrimaryAction() {
      const modal = document.getElementById("lesson-modal");
      const sections = state.dbLesson?.reviewSummary?.sections;
      if (modal.classList.contains("review-mode") && Array.isArray(sections) && Number(state.dbReviewPartIndex || 0) < sections.length - 1) {
        moveReviewSection(1);
        return;
      }
      startLessonChallenge();
    }

    async function openDatabaseTrack(slug, moduleSlug = null, lessonSlug = null, startMode = "review") {
      try {
        const { track, modules = [], lessons = [] } = await apiRequest(`/api/tracks/${encodeURIComponent(slug)}`);
        if (slug === "biologia" && !moduleSlug) {
          state.currentDbTrack = track;
          state.dbTrackModules = modules;
          state.dbTrackLessons = lessons;
          renderBiologyModules();
          document.getElementById("biology-modules-modal").classList.add("open");
          return;
        }
        const moduleLessons = moduleSlug ? lessons.filter(item => item.moduleSlug === moduleSlug) : lessons;
        if (!moduleLessons.length) throw new Error("Este módulo ainda não tem aulas publicadas.");
        const trackState = state.dbTracks?.find(item => item.slug === track.slug);
        const lesson = lessonSlug
          ? moduleLessons.find(item => item.slug === lessonSlug)
          : moduleLessons[Math.min(Number(trackState?.completed_count || 0), moduleLessons.length - 1)];
        if (!lesson.exercises?.length) throw new Error("Esta aula ainda não tem questões disponíveis.");
        document.getElementById("biology-modules-modal").classList.remove("open");
        state.currentDbTrack = track;
        state.dbLesson = lesson;
        state.dbExerciseIndex = 0;
        state.dbMatchingMatches = {};
        state.dbMatchingSelectedLeft = null;
        selectedQuizOption = null;
        document.getElementById("lesson-title").textContent = lesson.title;
        const phaseCount = new Set(lesson.exercises.map(exercise => Number(exercise.interactionData?.phaseNo || 1))).size;
        document.getElementById("lesson-xp-tag").textContent = phaseCount > 1
          ? `+30 XP · ${phaseCount} fases · ${lesson.exercises.length} questões`
          : `+30 XP · ${lesson.exercises.length} questões`;
        const trackMentor = trackMentorName(track);
        document.getElementById("modal-mentor-avatar").innerHTML = getMentorAvatar(mentorSlug(trackMentor), 76);
        document.getElementById("modal-mentor-name").textContent = `${trackMentor} explica:`;
        document.getElementById("modal-mentor-intro").textContent = lesson.summary;
        document.getElementById("lesson-explanation").innerHTML = databaseMarkdown(lesson.explanation);
        const reviewSummary = document.getElementById("lesson-review-summary");
        const useReviewSummary = startMode === "review" && lesson.slug === "biologia-origem-da-vida-introducao" && Array.isArray(lesson.reviewSummary?.sections) && lesson.reviewSummary.sections.length > 0;
        state.dbReviewPartIndex = 0;
        reviewSummary.innerHTML = useReviewSummary ? renderLessonReviewSummary(lesson.reviewSummary) : "";
        reviewSummary.hidden = !useReviewSummary;
        document.getElementById("lesson-explanation-card").hidden = useReviewSummary;
        const reviewNotice = lesson.exercises.some(exercise => exercise.editorialStatus === "draft") ? "Questões em revisão editorial. " : "";
        document.getElementById("lesson-tip").innerHTML = `<img src="./assets/icons/bulb.svg" alt=""><span>${reviewNotice}${escapeHTML((lesson.objectives || []).join(" • "))}</span>`;
        renderDbExercise();
        document.getElementById("lesson-intro-stage").hidden = false;
        document.getElementById("lesson-challenge-stage").hidden = true;
        document.getElementById("lesson-phase-complete-stage").hidden = true;
        document.getElementById("quiz-feedback").style.display = "none";
        document.getElementById("btn-start-lesson").hidden = false;
        document.getElementById("btn-review-previous").hidden = true;
        document.getElementById("btn-start-lesson").innerHTML = useReviewSummary ? "Próxima parte →" : '<img class="button-icon" src="./assets/icons/start.svg" alt=""> Vamos lá →';
        document.getElementById("btn-verify-answer").hidden = true;
        document.getElementById("btn-verify-answer").disabled = true;
        document.getElementById("btn-retry-quiz").hidden = true;
        document.getElementById("btn-next-db-question").hidden = true;
        document.getElementById("btn-continue-after-phase").hidden = true;
        document.getElementById("btn-complete-lesson").style.display = "none";
        document.getElementById("lesson-progress").style.width = "20%";
        document.getElementById("lesson-modal").classList.remove("challenge-mode", "review-mode");
        if (useReviewSummary) document.getElementById("lesson-modal").classList.add("review-mode");
        document.getElementById("lesson-modal").classList.add("open");
        if (startMode === "practice") startLessonChallenge();
      } catch (error) {
        alert(error.message);
      }
    }

    function renderBiologyModules() {
      const modules = state.dbTrackModules || [];
      document.getElementById("biology-modules-title").textContent = state.currentDbTrack?.name || "Biologia";
      document.getElementById("biology-modules-subtitle").textContent = `${modules.length} módulos organizados para a trilha de Biologia.`;
      document.getElementById("biology-modules-grid").innerHTML = modules.map(module => {
        const available = Number(module.exerciseCount) > 0;
        const exerciseCount = Number(module.exerciseCount || 0);
        const status = available ? `${exerciseCount} ${exerciseCount === 1 ? "questão disponível" : "questões disponíveis"}` : "Conteúdo em preparação";
        return `<article class="module-picker-card ${available ? "available" : "pending"}">
          <div class="module-card-top"><span class="module-card-number">${String(module.position).padStart(2, "0")}</span><span class="module-card-status">${escapeHTML(status)}</span></div>
          <h3>${escapeHTML(module.title)}</h3>
          <p>${escapeHTML(module.summary)}</p>
          <button class="module-card-action" ${available ? `onclick="openBiologyModule('${escapeHTML(module.slug)}')"` : "disabled"}>${available ? "Abrir atividade →" : "Em breve"}</button>
        </article>`;
      }).join("");
    }

    function closeBiologyModules() {
      document.getElementById("biology-modules-modal").classList.remove("open");
    }

    function openBiologyModule(moduleSlug) {
      openDatabaseTrack("biologia", moduleSlug);
    }

    function renderDbExercise() {
      const lesson = state.dbLesson;
      if (!lesson) return;
      const exercise = lesson.exercises[state.dbExerciseIndex];
      const optionsEl = document.getElementById("quiz-options");
      const counter = document.getElementById("quiz-counter");
      const phaseLabel = document.getElementById("quiz-phase-label");
      const pairs = exercise.interactionData?.pairs || [];
      counter.hidden = false;
      const phaseNo = Number(exercise.interactionData?.phaseNo || 1);
      const phaseTitle = exercise.interactionData?.phaseTitle || "";
      const phaseExercises = lesson.exercises.filter(item => Number(item.interactionData?.phaseNo || 1) === phaseNo);
      const phaseIndex = phaseExercises.findIndex(item => item.slug === exercise.slug);
      const phaseCount = new Set(lesson.exercises.map(item => Number(item.interactionData?.phaseNo || 1))).size;
      phaseLabel.hidden = phaseCount < 2;
      phaseLabel.textContent = phaseCount > 1 ? `Fase ${phaseNo} de ${phaseCount}${phaseTitle ? ` · ${phaseTitle}` : ""}` : "";
      counter.textContent = phaseCount > 1
        ? `Questão ${phaseIndex + 1} de ${phaseExercises.length} · ${state.dbExerciseIndex + 1} de ${lesson.exercises.length} no total`
        : `Questão ${state.dbExerciseIndex + 1} de ${lesson.exercises.length}`;
      document.getElementById("quiz-question").textContent = exercise.prompt;
      optionsEl.className = "quiz-options";
      state.dbMatchingMatches = {};
      state.dbMatchingSelectedLeft = null;
      state.dbMatchingRightItems = [];
      if (exercise.interactionType === "matching") {
        optionsEl.classList.add("matching-board");
        state.dbMatchingRightItems = pairs.map((pair, index) => ({ id: `pair-${index}`, text: pair.right }))
          .concat((exercise.interactionData?.distractors || []).map((text, index) => ({ id: `extra-${index}`, text })))
          .reverse();
        optionsEl.innerHTML = `
          <div class="matching-column"><span class="matching-column-title">Termo / situação</span>${pairs.map((pair, index) => `
            <button class="match-card ${state.dbMatchingMatches[index] ? "matched" : state.dbMatchingSelectedLeft === index ? "selected" : ""}" type="button" aria-pressed="${state.dbMatchingSelectedLeft === index}" onclick="selectDbMatchLeft(${index})">${escapeHTML(pair.left)}</button>`).join("")}</div>
          <div class="matching-column"><span class="matching-column-title">Correspondência</span>${state.dbMatchingRightItems.map(item => {
            const match = Object.entries(state.dbMatchingMatches).find(([, rightId]) => rightId === item.id);
            return `<button class="match-card ${match ? "matched" : ""}" type="button" aria-pressed="${Boolean(match)}" onclick="selectDbMatchRight('${item.id}')">${escapeHTML(item.text)}</button>`;
          }).join("")}</div>`;
      } else {
        if (exercise.interactionType === "word_bank") optionsEl.classList.add("word-bank-options");
        if (exercise.interactionType === "image_choice") optionsEl.classList.add("image-choice-options");
        optionsEl.innerHTML = (exercise.alternatives || []).map((option, index) => `
          <button class="quiz-option" type="button" aria-pressed="false" onclick="selectQuizOption(${index}, this)">
            ${exercise.interactionType === "image_choice" && option.icon ? `<span class="image-choice-icon" aria-hidden="true">${escapeHTML(option.icon)}</span>` : `<span aria-hidden="true">${escapeHTML(option.key)}.</span>`}
            <span>${escapeHTML(option.text)}</span>
          </button>`).join("");
      }
      document.getElementById("btn-verify-answer").disabled = exercise.interactionType === "matching" && pairs.length > 0;
    }

    function selectDbMatchLeft(index) {
      const exercise = state.dbLesson?.exercises[state.dbExerciseIndex];
      if (!exercise || exercise.interactionType !== "matching") return;
      state.dbMatchingSelectedLeft = index;
      renderDbMatchingBoard();
    }

    function selectDbMatchRight(rightId) {
      if (state.dbMatchingSelectedLeft === null) return;
      const leftIndex = state.dbMatchingSelectedLeft;
      for (const [matchedLeft, matchedRight] of Object.entries(state.dbMatchingMatches)) {
        if (matchedRight === rightId || Number(matchedLeft) === leftIndex) delete state.dbMatchingMatches[matchedLeft];
      }
      state.dbMatchingMatches[leftIndex] = rightId;
      state.dbMatchingSelectedLeft = null;
      renderDbMatchingBoard();
      const exercise = state.dbLesson.exercises[state.dbExerciseIndex];
      document.getElementById("btn-verify-answer").disabled = Object.keys(state.dbMatchingMatches).length !== (exercise.interactionData?.pairs || []).length;
    }

    function renderDbMatchingBoard() {
      const exercise = state.dbLesson?.exercises[state.dbExerciseIndex];
      if (exercise?.interactionType !== "matching") return;
      const pairs = exercise.interactionData?.pairs || [];
      document.getElementById("quiz-options").innerHTML = `
        <div class="matching-column"><span class="matching-column-title">Termo / situação</span>${pairs.map((pair, index) => `
          <button class="match-card ${state.dbMatchingMatches[index] ? "matched" : state.dbMatchingSelectedLeft === index ? "selected" : ""}" type="button" aria-pressed="${state.dbMatchingSelectedLeft === index}" onclick="selectDbMatchLeft(${index})">${escapeHTML(pair.left)}</button>`).join("")}</div>
        <div class="matching-column"><span class="matching-column-title">Correspondência</span>${state.dbMatchingRightItems.map(item => {
          const match = Object.entries(state.dbMatchingMatches).find(([, rightId]) => rightId === item.id);
          return `<button class="match-card ${match ? "matched" : ""}" type="button" aria-pressed="${Boolean(match)}" onclick="selectDbMatchRight('${item.id}')">${escapeHTML(item.text)}</button>`;
        }).join("")}</div>`;
    }

    function renderSubjectFilters() {
      const categories = ["Todas", "Matemática", "Natureza", "Humanas", "Linguagens"];
      document.getElementById("subject-filters").innerHTML = categories.map(category => {
        const source = state.dbTracks || SUBJECT_CATALOG;
        const count = category === "Todas" ? source.length : source.filter(item => (state.dbTracks ? databaseCategory(item.area_slug) : item.category) === category).length;
        return `<button class="subject-filter ${activeSubjectFilter === category ? "active" : ""}" onclick="filterSubjects('${category}')">${category} (${count})</button>`;
      }).join("");
    }

    function filterSubjects(category) {
      activeSubjectFilter = category;
      renderSubjectFilters();
      renderSubjectCards();
    }

    function enemTrackCardMarkup() {
      return `<article class="hub-subject-card" style="--subject-color:#E58500;">
        <div class="hub-subj-top" style="align-items:flex-start;"><span style="display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:#FFF3E0;font-size:1.35rem;">📝</span><div style="flex:1;min-width:0;">
          <span class="subject-card-area" style="background:#FFF3E0;color:#B35D00;">Prática ENEM</span><h3 style="font-size:1.08rem;line-height:1.25;margin:2px 0 4px;">Questões do ENEM</h3>
          <small style="color:var(--navy-soft);font-weight:600;">Todas as áreas</small>
        </div></div>
        <div class="hub-subj-footer"><div style="font-size:.8rem;">Provas anteriores</div><button class="btn btn-primary btn-sm" style="background:#E58500;box-shadow:none;white-space:nowrap;border-radius:12px;" onclick="openEnemPractice()">Praticar →</button></div>
      </article>`;
    }

    function renderSubjectCards() {
      if (state.dbTracks) {
        const visibleTracks = state.dbTracks.filter(track => activeSubjectFilter === "Todas" || databaseCategory(track.area_slug) === activeSubjectFilter);
        document.getElementById("hub-subjects-grid").innerHTML = enemTrackCardMarkup() + visibleTracks.map(track => {
          const category = databaseCategory(track.area_slug);
          const color = /^#[0-9A-Fa-f]{6}$/.test(track.accent_color) ? track.accent_color : "#84A92C";
          const done = Number(track.completed_count) || 0;
          const total = Number(track.lesson_count) || 0;
          const pct = total ? Math.round(done / total * 100) : 0;
          const lesson = track.next_lesson_title || "Conteúdo em preparação";
          const mentorName = trackMentorName(track);
          const icon = areaIcon(track.area_slug);
          return `<article class="hub-subject-card" style="--subject-color:${color};">
            <div>
              <div class="hub-subj-top" style="align-items:flex-start;">
                <span aria-hidden="true" style="display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:14px;background:color-mix(in srgb,${color} 12%,white);font-size:1.35rem;">${icon}</span>
                <div style="flex:1;min-width:0;">
                  <span class="subject-card-area" style="background:color-mix(in srgb,${color} 12%,white);color:${color};">${category}</span>
                  <h3 style="font-size:1.08rem;line-height:1.25;margin:2px 0 4px;">${escapeHTML(track.name)}</h3>
                  <small style="color:var(--navy-soft);font-weight:600;">${escapeHTML(mentorName)}</small>
                </div>
              </div>
              <div style="margin-top:16px;">
                <div class="subject-progress-row"><span>Progresso</span><span style="color:${color};">${pct}%</span></div>
                <div class="mini-bar-track" style="height:7px;margin:7px 0 0;"><div class="mini-bar-fill" style="width:${pct}%;background:${color};"></div></div>
              </div>
            </div>
            <div class="hub-subj-footer">
              <div style="font-size:.8rem;min-width:0;line-height:1.4;"><span class="subject-next-label">Próximo passo</span><strong>${escapeHTML(lesson)}</strong></div>
              <button class="btn btn-primary btn-sm" style="background:${color};box-shadow:none;white-space:nowrap;border-radius:12px;" onclick="openStudyTrack('${track.slug}')">${done ? "Continuar →" : "Começar →"}</button>
            </div>
          </article>`;
        }).join("");
        return;
      }
      const visible = activeSubjectFilter === "Todas" ? SUBJECT_CATALOG : SUBJECT_CATALOG.filter(item => item.category === activeSubjectFilter);
      document.getElementById("hub-subjects-grid").innerHTML = enemTrackCardMarkup() + visible.map(item => {
        const localSlug = item.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const subj = SUBJECTS[item.area];
        const done = state.unlockedIndex[item.area];
        const total = subj.nodes.length;
        const pct = Math.round(done / total * 100);
        const nextTitle = done < total ? subj.nodes[done].title : "Trilha concluída";
        return `<article class="hub-subject-card" style="--subject-color:${item.color};">
          <div>
            <div class="hub-subj-top" style="align-items:flex-start;">
              <span aria-hidden="true" style="display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:14px;background:color-mix(in srgb,${item.color} 12%,white);font-size:1.35rem;">${item.icon}</span>
              <div style="flex:1;min-width:0;">
                <span class="subject-card-area" style="background:color-mix(in srgb,${item.color} 12%,white);color:${item.color};">${item.category}</span>
                <h3 style="font-size:1.08rem;line-height:1.25;margin:2px 0 4px;">${item.title}</h3>
                <small style="color:var(--navy-soft);font-weight:600;">${item.mentorName}</small>
              </div>
            </div>
            <div style="margin-top:16px;">
              <div class="subject-progress-row"><span>Progresso</span><span style="color:${item.color};">${pct}%</span></div>
              <div class="mini-bar-track" style="height:7px;margin:7px 0 0;"><div class="mini-bar-fill" style="width:${pct}%;background:${item.color};"></div></div>
            </div>
          </div>
          <div class="hub-subj-footer">
            <div style="font-size:.8rem;min-width:0;line-height:1.4;"><span class="subject-next-label">Próximo passo</span><strong>${escapeHTML(nextTitle)}</strong></div>
            <button class="btn btn-primary btn-sm" style="background:${item.color};box-shadow:none;white-space:nowrap;border-radius:12px;" onclick="openStudyTrack('${localSlug}')">${done ? "Continuar →" : "Começar →"}</button>
          </div>
        </article>`;
      }).join("");
    }

    function renderProfileTab() {
      document.getElementById("profile-name-input").value = state.name;
      renderAvatarCreator();

      document.getElementById("profile-goal-pills").innerHTML = [15, 30, 60, 120].map(g => `
        <button class="day-pill ${state.goalMins === g ? 'selected' : ''}" style="width:auto;padding:0 14px;height:40px;font-size:0.86rem;" onclick="updateGoalFromProfile(${g})">
          ${g >= 60 ? (g/60) + 'h/dia' : g + ' min'}
        </button>
      `).join("");

      document.getElementById("profile-days-pills").innerHTML = ALL_DAYS.map(d => `
        <button class="day-pill ${state.days.includes(d) ? 'selected' : ''}" style="width:44px;height:40px;font-size:0.84rem;" onclick="toggleDayFromProfile('${d}')">${d}</button>
      `).join("");

      document.getElementById("profile-badges-grid").innerHTML = BADGES.map(b => {
        const unlocked = b.check(state);
        return `
          <div class="badge-item ${unlocked ? 'unlocked' : ''}">
            <div class="badge-emoji"><img src="./assets/icons/${b.icon}" alt=""></div>
            <div>
              <strong style="font-size:0.88rem; display:block;">${b.title}</strong>
              <small style="font-size:0.76rem; color: var(--navy-soft);">${unlocked ? '<img class="icon-inline" src="./assets/icons/check.svg" alt=""> Desbloqueada!' : b.desc}</small>
            </div>
          </div>
        `;
      }).join("");

      document.getElementById("profile-area-breakdown").innerHTML = Object.entries(SUBJECTS).map(([key, s]) => `
        <div style="display:flex; justify-content:space-between;">
          <span><strong>${s.short}</strong> (${s.mentorName})</span>
          <span style="font-weight:700; color:${s.color};">${state.unlockedIndex[key]} / ${s.nodes.length} casas</span>
        </div>
      `).join("");
    }

    function updateProfileName(val) { if (val.trim()) { state.name = val.trim(); saveProgress(); renderHub(); syncDatabaseProfile().catch(() => {}); } }
    function updateGoalFromProfile(mins) { state.goalMins = mins; saveProgress(); renderHub(); syncDatabaseProfile().catch(() => {}); }
    function toggleDayFromProfile(day) {
      if (state.days.includes(day)) { if (state.days.length > 1) state.days = state.days.filter(d => d !== day); }
      else state.days.push(day);
      saveProgress();
      renderHub();
      syncDatabaseProfile().catch(() => {});
    }

    function openSubjectTrail(key) {
      state.currentSubject = key;
      const item = SUBJECT_CATALOG.find(subject => subject.area === key);
      if (item) openStudyTrack(item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
    }

    // =========================================================
    // TRILHA EM ESPIRAL DA MATÉRIA
    // =========================================================
    let activeStudySteps = [];

    async function openStudyTrack(slug) {
      try {
        const data = await apiRequest(`/api/tracks/${encodeURIComponent(slug)}`);
        activeStudyTrack = data;
        state.currentTrackSlug = slug;
        saveProgress();
        goToScreen("trail");
      } catch (error) {
        alert(error.message);
      }
    }

    function studyIcon(title, position) {
      const value = String(title || "").toLowerCase();
      if (/origem|terra|universo|como a vida pode ter surgido/.test(value)) return "globe.png";
      if (/bioquímica|molécula|sopa|experimento/.test(value)) return "test-tube.svg";
      if (/célula|citologia|histologia/.test(value)) return "cell.svg";
      if (/genética|dna|biotecnologia/.test(value)) return "dna.svg";
      if (/ecologia|ambiente|evolução|vida/.test(value)) return "olive-branch.svg";
      if (/física|energia|movimento/.test(value)) return "sun.svg";
      if (/filosofia|pensamento|ideia/.test(value)) return "brain.svg";
      if (/história|literatura|leitura/.test(value)) return "book.svg";
      return ["globe.png", "microscope.svg", "test-tube.svg", "dna.svg"][Number(position || 1) % 4];
    }

    function renderTrailScreen() {
      const track = activeStudyTrack?.track;
      const path = document.getElementById("study-path");
      const continueButton = document.getElementById("study-continue");
      document.getElementById("trail-subject-title").textContent = track?.name || "Biologia";
      document.getElementById("trail-xp-count").textContent = state.xp;
      document.getElementById("trail-streak-count").textContent = state.streak;
      if (!track) {
        document.getElementById("study-board-title").textContent = "Sua trilha";
        path.innerHTML = '<div class="study-node-empty">Carregando sua matéria…</div>';
        continueButton.disabled = true;
        return;
      }

      const modules = activeStudyTrack.modules || [];
      const lessons = activeStudyTrack.lessons || [];
      const usesModules = modules.length > 0;
      const items = usesModules
        ? modules.map(module => ({ ...module, kind: "module", title: module.title, available: Number(module.exerciseCount) > 0 }))
        : lessons.map(lesson => ({ ...lesson, kind: "lesson", available: lesson.exercises?.length > 0 }));
      const summary = state.dbTracks?.find(item => item.slug === track.slug);
      const completed = Number(usesModules ? summary?.module_completed_count : summary?.completed_count) || 0;
      const playable = items.filter(item => item.available);
      const currentPlayableIndex = Math.min(completed, Math.max(0, playable.length - 1));
      activeStudySteps = items.map(item => ({ ...item, status: "locked" }));
      let playableIndex = 0;
      activeStudySteps = activeStudySteps.map(item => {
        if (!item.available) return item;
        const status = playableIndex < completed ? "done" : playableIndex === currentPlayableIndex ? "available" : "locked";
        playableIndex += 1;
        return { ...item, status };
      });

      const current = activeStudySteps.find(item => item.status === "available");
      const doneCount = Math.min(completed, usesModules ? modules.length : lessons.length);
      const total = items.length;
      const isUnitTrack = usesModules;
      const progressDone = isUnitTrack ? Math.min(Number(summary?.completed_count) || 0, lessons.length) : doneCount;
      const progressTotal = isUnitTrack ? lessons.length : total;
      const pct = progressTotal ? Math.round(progressDone / progressTotal * 100) : 0;
      document.getElementById("study-area-label").textContent = `TRILHA DE ${track.name.toUpperCase()}`;
      document.getElementById("study-board-title").textContent = isUnitTrack ? `Unidades de ${track.name}` : track.name;
      document.getElementById("board-banner").style.display = isUnitTrack ? "none" : "flex";
      document.getElementById("board-banner").style.background = "#319b96";
      document.getElementById("progress-counter").textContent = `${pct}%`;
      document.getElementById("study-progress-bar").style.width = `${pct}%`;
      document.getElementById("study-progress-text").textContent = `${progressDone} de ${progressTotal} ${isUnitTrack ? "tarefas" : "etapas"} concluídas`;
      const currentPosition = current?.position || (activeStudySteps.indexOf(current) + 1);
      document.getElementById("study-next-label").textContent = current ? `${isUnitTrack ? "UNIDADE" : "ETAPA"} ${currentPosition} DE ${total}` : playable.length ? "TRILHA CONCLUÍDA" : "NOVOS CONTEÚDOS EM BREVE";
      document.getElementById("study-next-title").textContent = current?.title || "Parabéns pela trilha!";
      document.getElementById("study-next-description").textContent = current?.summary || (current ? "Uma etapa curta para avançar no seu ritmo." : "Você concluiu todas as etapas disponíveis.");
      continueButton.disabled = !current;
      continueButton.textContent = current ? "COMEÇAR →" : playable.length ? "TRILHA CONCLUÍDA" : "EM BREVE";
      const trackMentor = trackMentorName(track);
      const mentorKey = mentorSlug(trackMentor);
      document.getElementById("trail-mentor-avatar").innerHTML = getMentorAvatar(mentorKey, 116);
      document.getElementById("trail-mentor-name").textContent = trackMentor;
      document.getElementById("trail-mentor-speech").textContent = current?.summary || `Continue sua jornada de ${track.name} em pequenas etapas.`;
      if (isUnitTrack) {
        const unitPalette = [
          ["#319b96", "#247b77"], ["#ff6149", "#d9452f"], ["#0b253a", "#071a29"],
          ["#84a92c", "#607c1f"], ["#319b96", "#247b77"], ["#ff6149", "#d9452f"],
          ["#0b253a", "#071a29"], ["#84a92c", "#607c1f"], ["#319b96", "#247b77"],
          ["#ff6149", "#d9452f"], ["#0b253a", "#071a29"], ["#84a92c", "#607c1f"], ["#319b96", "#247b77"]
        ];
        path.innerHTML = modules.map((module, index) => {
          const unit = activeStudySteps[index];
          const [color, shadow] = unitPalette[index % unitPalette.length];
          const unitLessons = lessons.filter(lesson => lesson.moduleSlug === module.slug);
          const completedLessons = Number(summary?.completed_count) || 0;
          const completedInUnit = unitLessons.filter(lesson => lessons.findIndex(item => item.slug === lesson.slug) < completedLessons).length;
          const unitPercent = unitLessons.length ? Math.round(completedInUnit / unitLessons.length * 100) : unit?.status === "done" ? 100 : 0;
          const activities = unitLessons.length ? unitLessons.map(lesson => {
            const lessonIndex = lessons.findIndex(item => item.slug === lesson.slug);
            const lessonStatus = lessonIndex < completedLessons ? "done" : lessonIndex === completedLessons && Number(module.exerciseCount) > 0 ? "available" : "locked";
            const hasQuestions = Number(module.exerciseCount) > 0 && Number(lesson.exercises?.length) > 0;
            const label = !hasQuestions ? "Em preparação" : lessonStatus === "done" ? "Concluída · revisar" : lessonStatus === "available" ? "Disponível" : "Bloqueada";
            const icon = !hasQuestions || lessonStatus === "locked" ? "lock.svg" : studyIcon(lesson.title, module.position);
            const canStart = hasQuestions && ["available", "done"].includes(lessonStatus);
            const questionCount = Number(lesson.exercises?.length) || 0;
            const tooltipId = `activity-tip-${lesson.slug}`;
            return `<article class="study-path-node"><button class="study-node-button ${lessonStatus}" type="button" ${canStart ? `onclick="showStudyTaskActions(${index}, '${escapeHTML(lesson.slug)}', '${lessonStatus}', this)"` : "disabled"} aria-label="${escapeHTML(lesson.title)} — ${escapeHTML(label)}${questionCount ? ` — ${questionCount} questões` : ""}" aria-describedby="${tooltipId}" title="${escapeHTML(label)}${questionCount ? ` · ${questionCount} questões` : ""}"><img src="./assets/icons/${icon}" alt=""></button><div class="study-node-tooltip" id="${tooltipId}" role="tooltip"><span>${escapeHTML(label)}</span>${questionCount ? `<small>${questionCount} questões</small>` : ""}</div><div class="study-node-copy"><h3>${escapeHTML(lesson.title)}</h3></div></article>`;
          }).join("") : `<div class="study-unit-empty">${Number(module.exerciseCount) ? "Atividade disponível em breve." : "Atividades em preparação."}</div>`;
          return `<section class="study-unit-section" style="--unit-color:${color};--unit-shadow:${shadow}"><header class="study-unit-banner"><div><small>UNIDADE ${String(module.position).padStart(2, "0")} · ${escapeHTML(track.name.toUpperCase())}</small><h2>${escapeHTML(module.title)}</h2></div><span class="study-unit-percent">${unitPercent}%</span></header><h3 class="study-unit-activity-title">Trilha de atividades</h3><div class="study-unit-path">${activities}</div></section>`;
        }).join("");
      } else {
        path.innerHTML = activeStudySteps.length ? activeStudySteps.map((item, index) => {
          const icon = item.status === "locked" ? "lock.svg" : item.type === "chest" ? "chest.svg" : item.type === "trophy" ? "trophy.svg" : studyIcon(item.title, item.position);
          const label = item.status === "done" ? "Concluída" : item.status === "available" ? "Disponível" : item.available ? "Bloqueada" : "Em preparação";
          const disabled = item.status !== "available";
          return `<article class="study-path-node"><button class="study-node-button ${item.status}" type="button" ${disabled ? "disabled" : `onclick="startStudyStep(${index})"`} aria-label="${escapeHTML(item.title)} — ${label}"><img src="./assets/icons/${icon}" alt=""></button><div class="study-node-copy"><h3>${escapeHTML(item.title)}</h3><p class="${item.status === "available" ? "is-available" : ""}">${label}</p></div></article>`;
        }).join("") : '<div class="study-node-empty">Ainda não há etapas nesta trilha.</div>';
      }
    }

    function startCurrentStudyStep() {
      const index = activeStudySteps.findIndex(item => item.status === "available");
      if (index >= 0) startStudyStep(index);
    }

    function startStudyStep(index, lessonSlug = null) {
      const item = activeStudySteps[index];
      if (!item || !["available", "done"].includes(item.status)) return;
      if (item.kind === "module") openDatabaseTrack(activeStudyTrack.track.slug, item.slug, lessonSlug);
      else openDatabaseTrack(activeStudyTrack.track.slug);
    }

    let pendingStudyTask = null;
    function showStudyTaskActions(moduleIndex, lessonSlug, lessonStatus, taskButton) {
      const lesson = activeStudyTrack?.lessons?.find(item => item.slug === lessonSlug);
      if (!lesson || !taskButton || !["available", "done"].includes(lessonStatus)) return;
      pendingStudyTask = { moduleIndex, lessonSlug, taskButton };
      const completed = lessonStatus === "done";
      const phases = [...(lesson.phaseProgress || [])].sort((a, b) => Number(a.phaseNo) - Number(b.phaseNo));
      const phaseCount = phases.length;
      const completedPhaseCount = phases.filter(phase => Number(phase.completedExerciseCount) >= Number(phase.exerciseCount) && Number(phase.exerciseCount) > 0).length;
      document.getElementById("study-task-title").textContent = lesson.title;
      const phaseProgress = document.getElementById("study-task-phase-progress");
      phaseProgress.hidden = phaseCount < 2;
      const displayedCompletedPhaseCount = completed ? phaseCount : completedPhaseCount;
      phaseProgress.textContent = phaseCount > 1 ? `${displayedCompletedPhaseCount} de ${phaseCount} fases concluídas` : "";
      document.getElementById("study-task-description").textContent = completed
        ? "Você já concluiu esta etapa. Pratique de novo ou revise o conteúdo."
        : "Pronto para aprender? Comece a praticar ou revise a explicação antes do desafio.";
      document.getElementById("study-task-practice").textContent = completed ? "PRATICAR" : "COMEÇAR A PRATICAR";
      const overlay = document.getElementById("study-task-overlay");
      const card = overlay.querySelector(".study-task-card");
      card.classList.remove("point-above");
      overlay.classList.add("open");
      requestAnimationFrame(() => {
        const rect = taskButton.getBoundingClientRect();
        const cardWidth = card.getBoundingClientRect().width;
        const cardHeight = card.getBoundingClientRect().height;
        const margin = 16;
        const left = Math.max(margin, Math.min(window.innerWidth - cardWidth - margin, rect.left + rect.width / 2 - cardWidth / 2));
        let top = rect.bottom + 18;
        if (top + cardHeight > window.innerHeight - margin) {
          top = Math.max(margin, rect.top - cardHeight - 18);
          card.classList.add("point-above");
        }
        card.style.left = `${left}px`;
        card.style.top = `${top}px`;
        card.style.setProperty("--arrow-x", `${Math.max(28, Math.min(cardWidth - 28, rect.left + rect.width / 2 - left))}px`);
        overlay.querySelector(".study-task-close").focus();
      });
    }

    function closeStudyTaskActions() {
      document.getElementById("study-task-overlay").classList.remove("open");
      pendingStudyTask = null;
    }

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && document.getElementById("study-task-overlay").classList.contains("open")) closeStudyTaskActions();
    });

    function chooseStudyTaskAction(mode) {
      if (!pendingStudyTask) return;
      const { moduleIndex, lessonSlug } = pendingStudyTask;
      closeStudyTaskActions();
      const item = activeStudySteps[moduleIndex];
      if (!item || item.kind !== "module") return;
      openDatabaseTrack(activeStudyTrack.track.slug, item.slug, lessonSlug, mode === "practice" ? "practice" : "review");
    }

    function drawTrailSpiralSVG(subj, unlocked) {
      const svg = document.getElementById("spiral-svg");
      const cx = 350, cy = 275;
      const totalNodes = subj.nodes.length;
      const tileColors = ["#FF6149", "#FACC15", "#3B82F6", "#22C55E", "#A855F7", "#FB923C", "#06B6D4", "#EC4899"];

      const spiralPoints = [];
      const steps = 140;
      const startAngle = Math.PI * 0.95;
      const endAngle = Math.PI * 4.15;

      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const angle = startAngle + t * (endAngle - startAngle);
        spiralPoints.push({
          x: cx + (285 * (1 - t * 0.80)) * Math.cos(angle),
          y: cy + (215 * (1 - t * 0.80)) * Math.sin(angle)
        });
      }

      const pathD = spiralPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

      let svgContent = `
        <ellipse cx="${cx}" cy="${cy}" rx="328" ry="255" fill="#F4EFE4" stroke="#E5DEC9" stroke-width="4"/>
        <ellipse cx="${cx}" cy="${cy}" rx="315" ry="242" fill="#FCF9F2" stroke="#EFE8D8" stroke-width="2"/>
        <path d="${pathD}" fill="none" stroke="#E2DDD2" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${pathD}" fill="none" stroke="#FFFFFF" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>
      `;

      for (let i = 0; i < totalNodes - 1; i++) {
        const sIdx = Math.floor((i / (totalNodes - 1)) * steps);
        const eIdx = Math.floor(((i + 1) / (totalNodes - 1)) * steps);
        const segD = spiralPoints.slice(sIdx, eIdx + 1).map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
        svgContent += `<path d="${segD}" fill="none" stroke="${tileColors[i % tileColors.length]}" stroke-width="34" stroke-linecap="round" opacity="0.18"/>`;
      }

      svgContent += `<path d="${pathD}" fill="none" stroke="#CBD5E1" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round"/>`;

      const firstPt = spiralPoints[0];
      svgContent += `
        <g transform="translate(${firstPt.x - 10}, ${firstPt.y + 44})">
          <rect x="-44" y="-14" width="88" height="26" rx="13" fill="#22C55E"/>
          <image href="./assets/icons/start.svg" x="-36" y="-10" width="18" height="18" preserveAspectRatio="xMidYMid meet"/>
          <text x="8" y="3" text-anchor="middle" fill="white" font-family="Plus Jakarta Sans" font-size="11" font-weight="800">INÍCIO</text>
        </g>
      `;

      subj.nodes.forEach((node, i) => {
        const pt = spiralPoints[Math.min(steps, Math.round((i / (totalNodes - 1)) * steps))];
        const isDone = i < unlocked, isActive = i === unlocked, isLocked = i > unlocked;

        let fill = "#E2E8F0", shadow = "#CBD5E1", iconFile = "lock.svg";
        if (isDone) { fill = "#22C55E"; shadow = "#16A34A"; }
        else if (isActive) { fill = subj.color; shadow = "#0B253A"; }

        if (isLocked) iconFile = "lock.svg";
        else if (node.type === "chest") iconFile = "chest.svg";
        else if (node.type === "trophy") iconFile = "trophy.svg";
        else if (isDone) iconFile = "bulb.svg";
        else if (isActive) iconFile = "bulb.svg";
        const iconSVG = `<image href="./assets/icons/${iconFile}" x="-17" y="-17" width="34" height="34" preserveAspectRatio="xMidYMid meet" pointer-events="none"${isDone ? ' style="filter:grayscale(.65) sepia(1) saturate(2) hue-rotate(65deg)"' : ""}/>`;

        const clickAttr = isLocked ? 'aria-disabled="true"' : `role="button" tabindex="0" aria-label="Abrir ${node.title}" onclick="openLesson(${i})" onkeydown="if(event.key === 'Enter' || event.key === ' '){event.preventDefault();openLesson(${i})}"`;

        svgContent += `
          <g class="${isLocked ? 'trail-node-locked' : 'trail-node-group'}" transform="translate(${pt.x}, ${pt.y})" ${clickAttr}>
            ${isActive ? `<circle cx="0" cy="0" r="34" fill="none" stroke="${subj.color}" stroke-width="4" class="pulse-circle"/>` : ""}
            <circle cx="0" cy="5" r="26" fill="${shadow}"/>
            <circle cx="0" cy="0" r="26" fill="${fill}" stroke="white" stroke-width="3"/>
            ${iconSVG}
            <circle cx="20" cy="18" r="10" fill="white" stroke="${isLocked ? '#CBD5E1' : subj.color}" stroke-width="2"/>
            <text x="20" y="22" text-anchor="middle" font-family="Plus Jakarta Sans" font-size="10" font-weight="800" fill="#0B253A">${i + 1}</text>
            ${isActive ? `
              <g class="start-tooltip" transform="translate(0, -44)">
                <rect x="-46" y="-15" width="92" height="28" rx="10" fill="#0B253A"/>
                <polygon points="-6,13 6,13 0,20" fill="#0B253A"/>
                <text x="0" y="3" text-anchor="middle" fill="white" font-family="Plus Jakarta Sans" font-size="11" font-weight="800">COMEÇAR!</text>
              </g>
            ` : ""}
          </g>
        `;
      });

      svg.innerHTML = svgContent;
    }

    // MODAL DE AULA
    function openLesson(nodeIndex) {
      state.dbLesson = null;
      state.activeNodeIndex = nodeIndex;
      selectedQuizOption = null;
      const subj = SUBJECTS[state.currentSubject];
      const node = subj.nodes[nodeIndex];
      const mentorKey = node.type === "chest" ? "diogenes" : subj.mentorKey;
      const mentorName = node.type === "chest" ? "Diógenes" : subj.mentorName;

      document.getElementById("lesson-title").textContent = `${nodeIndex + 1}. ${node.title}`;
      document.getElementById("lesson-xp-tag").textContent = node.type === "chest" ? "+50 XP Bônus" : "+30 XP";
      document.getElementById("modal-mentor-avatar").innerHTML = getMentorAvatar(mentorKey, 76);
      document.getElementById("modal-mentor-name").textContent = `${mentorName} explica:`;
      document.getElementById("modal-mentor-intro").textContent = node.intro;
      document.getElementById("lesson-explanation").innerHTML = node.explain;
      const tipIcon = node.type === "chest" ? "chest.svg" : "bulb.svg";
      const tipText = node.tip.replace(/^💡\s*/, "");
      document.getElementById("lesson-tip").innerHTML = `<img src="./assets/icons/${tipIcon}" alt=""><span>${tipText}</span>`;
      document.getElementById("quiz-question").textContent = node.question;
      document.getElementById("quiz-phase-label").hidden = true;
      document.getElementById("quiz-counter").hidden = true;
      document.getElementById("quiz-options").innerHTML = node.options.map((opt, idx) => `
        <button class="quiz-option" type="button" aria-pressed="false" onclick="selectQuizOption(${idx}, this)">
          <span aria-hidden="true">${String.fromCharCode(65 + idx)}.</span> ${opt}
        </button>
      `).join("");

      document.getElementById("lesson-intro-stage").hidden = false;
      document.getElementById("lesson-challenge-stage").hidden = true;
      document.getElementById("lesson-phase-complete-stage").hidden = true;
      document.getElementById("quiz-feedback").style.display = "none";
      document.getElementById("btn-start-lesson").hidden = false;
      document.getElementById("btn-verify-answer").hidden = true;
      document.getElementById("btn-verify-answer").disabled = true;
      document.getElementById("btn-retry-quiz").hidden = true;
      document.getElementById("btn-next-db-question").hidden = true;
      document.getElementById("btn-continue-after-phase").hidden = true;
      document.getElementById("btn-complete-lesson").style.display = "none";
      document.getElementById("lesson-progress").style.width = "20%";
      document.getElementById("lesson-modal").classList.remove("challenge-mode");
      document.getElementById("lesson-modal").classList.add("open");
    }

    function closeLesson() { document.getElementById("lesson-modal").classList.remove("open", "challenge-mode", "review-mode"); }

    function startLessonChallenge() {
      state.dbAnswerStartedAt = performance.now();
      document.getElementById("lesson-modal").classList.remove("review-mode");
      document.getElementById("lesson-modal").classList.add("challenge-mode");
      document.getElementById("lesson-intro-stage").hidden = true;
      document.getElementById("lesson-challenge-stage").hidden = false;
      document.getElementById("lesson-phase-complete-stage").hidden = true;
      document.getElementById("btn-start-lesson").hidden = true;
      document.getElementById("btn-review-previous").hidden = true;
      document.getElementById("btn-verify-answer").hidden = false;
      document.getElementById("lesson-progress").style.width = state.dbLesson
        ? `${Math.round(((state.dbExerciseIndex + 1) / state.dbLesson.exercises.length) * 100)}%`
        : "55%";
    }

    function selectQuizOption(optionIndex, btnEl) {
      selectedQuizOption = optionIndex;
      document.querySelectorAll("#quiz-options .quiz-option").forEach(button => {
        button.classList.remove("selected", "wrong", "correct");
        button.setAttribute("aria-pressed", "false");
      });
      btnEl.classList.add("selected");
      btnEl.setAttribute("aria-pressed", "true");
      document.getElementById("quiz-feedback").style.display = "none";
      document.getElementById("btn-verify-answer").disabled = false;
    }

    function verifyQuizAnswer() {
      const exercise = state.dbLesson?.exercises[state.dbExerciseIndex];
      if (exercise?.interactionType === "matching") {
        if (Object.keys(state.dbMatchingMatches).length !== (exercise.interactionData?.pairs || []).length) return;
        answerQuiz(null);
        return;
      }
      if (selectedQuizOption === null) return;
      answerQuiz(selectedQuizOption);
    }

    function retryQuiz() {
      if (state.dbLesson?.exercises[state.dbExerciseIndex]?.interactionType === "matching") {
        renderDbExercise();
        document.getElementById("btn-retry-quiz").hidden = true;
        document.getElementById("quiz-feedback").style.display = "none";
        document.getElementById("btn-verify-answer").hidden = false;
        return;
      }
      selectedQuizOption = null;
      document.querySelectorAll("#quiz-options .quiz-option").forEach(button => {
        button.disabled = false;
        button.classList.remove("selected", "wrong", "correct");
        button.setAttribute("aria-pressed", "false");
      });
      const verifyButton = document.getElementById("btn-verify-answer");
      verifyButton.hidden = false;
      verifyButton.disabled = true;
      verifyButton.textContent = "Verificar";
      document.getElementById("btn-retry-quiz").hidden = true;
      document.getElementById("quiz-feedback").style.display = "none";
    }

    async function answerQuiz(chosenIdx) {
      if (state.dbLesson) {
        const lesson = state.dbLesson;
        const exercise = lesson.exercises[state.dbExerciseIndex];
        const isMatching = exercise.interactionType === "matching";
        const selected = isMatching ? { key: "A" } : exercise.alternatives[chosenIdx];
        if (!selected) return;
        const fb = document.getElementById("quiz-feedback");
        const options = [...document.querySelectorAll("#quiz-options .quiz-option")];
        const chosenButton = options[chosenIdx];
        const verifyButton = document.getElementById("btn-verify-answer");
        try {
          const responseData = isMatching ? { matches: Object.entries(state.dbMatchingMatches).map(([leftIndex, rightId]) => ({
            left: exercise.interactionData.pairs[Number(leftIndex)].left,
            right: state.dbMatchingRightItems.find(item => item.id === rightId)?.text
          })) } : {};
          const result = await apiRequest(`/api/lessons/${encodeURIComponent(lesson.slug)}/answer`, {
            method: "POST",
            body: JSON.stringify({ exerciseSlug: exercise.slug, selectedKey: selected.key, responseData, responseTimeMs: Math.max(0, Math.round(performance.now() - state.dbAnswerStartedAt)) })
          });
          verifyButton.hidden = true;
          fb.style.display = "block";
          fb.style.background = result.correct ? "#DCFCE7" : "#FEE2E2";
          fb.style.color = result.correct ? "#166534" : "#991B1B";
          fb.textContent = result.correct ? `🎉 Muito bem! ${result.feedback}` : `🤔 Ainda não. ${result.feedback}`;
          options.forEach(button => { button.disabled = true; });
          if (chosenButton) {
            chosenButton.classList.remove("selected");
            chosenButton.classList.add(result.correct ? "correct" : "wrong");
          }
          if (result.correct) {
            const completedPhase = lesson.phaseProgress?.find(phase => Number(phase.phaseNo) === Number(exercise.interactionData?.phaseNo || 1));
            if (completedPhase && !completedPhase.completedExerciseSlugs.includes(exercise.slug)) {
              completedPhase.completedExerciseSlugs.push(exercise.slug);
              completedPhase.completedExerciseCount += 1;
            }
            const currentPhase = Number(exercise.interactionData?.phaseNo || 1);
            const nextExercise = lesson.exercises[state.dbExerciseIndex + 1];
            const nextPhase = Number(nextExercise?.interactionData?.phaseNo || currentPhase);
            const nextButton = document.getElementById("btn-next-db-question");
            const endsPhase = !nextExercise || nextPhase !== currentPhase;
            nextButton.textContent = endsPhase
              ? "Concluir fase →"
              : "Próxima questão →";
            document.getElementById("lesson-progress").style.width = `${Math.round(((state.dbExerciseIndex + 1) / lesson.exercises.length) * 100)}%`;
            nextButton.style.display = "";
            nextButton.hidden = false;
          } else {
            document.getElementById("btn-retry-quiz").hidden = false;
          }
        } catch (error) {
          fb.style.display = "block";
          fb.style.background = "#FFF1EE";
          fb.style.color = "#9F2D20";
          fb.textContent = error.message;
          verifyButton.hidden = false;
          verifyButton.disabled = false;
        }
        return;
      }
      const node = SUBJECTS[state.currentSubject].nodes[state.activeNodeIndex];
      const fb = document.getElementById("quiz-feedback");
      const options = [...document.querySelectorAll("#quiz-options .quiz-option")];
      const chosenButton = options[chosenIdx];
      const verifyButton = document.getElementById("btn-verify-answer");
      verifyButton.hidden = true;
      fb.style.display = "block";

      if (chosenIdx === node.correct) {
        chosenButton.classList.remove("selected");
        chosenButton.classList.add("correct");
        options.forEach(button => { button.disabled = true; });
        fb.style.background = "#DCFCE7";
        fb.style.color = "#166534";
        fb.textContent = "🎉 Muito bem! Você acertou. A próxima etapa já está pronta.";
        document.getElementById("lesson-progress").style.width = "100%";
        document.getElementById("btn-complete-lesson").style.display = "inline-flex";
      } else {
        chosenButton.classList.remove("selected");
        chosenButton.classList.add("wrong");
        options.forEach(button => { button.disabled = true; });
        fb.style.background = "#FEE2E2";
        fb.style.color = "#991B1B";
        fb.textContent = "🤔 Ainda não. Revise a dica e tente outra alternativa.";
        document.getElementById("btn-retry-quiz").hidden = false;
      }
    }

    function advanceDbExercise() {
      if (!state.dbLesson) return;
      const currentExercise = state.dbLesson.exercises[state.dbExerciseIndex];
      const nextExercise = state.dbLesson.exercises[state.dbExerciseIndex + 1];
      const currentPhase = Number(currentExercise.interactionData?.phaseNo || 1);
      const nextPhase = Number(nextExercise?.interactionData?.phaseNo || currentPhase);
      if (!nextExercise || nextPhase !== currentPhase) {
        showDbPhaseCompletion(currentExercise);
        return;
      }
      moveToDbExercise(state.dbExerciseIndex + 1);
    }

    function showDbPhaseCompletion(exercise) {
      const lesson = state.dbLesson;
      const phaseNo = Number(exercise.interactionData?.phaseNo || 1);
      const phases = [...new Set(lesson.exercises.map(item => Number(item.interactionData?.phaseNo || 1)))];
      const phaseTitle = exercise.interactionData?.phaseTitle || `Fase ${phaseNo}`;
      const isFinalPhase = state.dbExerciseIndex === lesson.exercises.length - 1;
      document.getElementById("lesson-intro-stage").hidden = true;
      document.getElementById("lesson-challenge-stage").hidden = true;
      document.getElementById("lesson-phase-complete-stage").hidden = false;
      document.getElementById("phase-complete-eyebrow").textContent = `FASE ${phaseNo} DE ${phases.length} · ${phaseTitle}`;
      document.getElementById("phase-complete-title").textContent = isFinalPhase ? "Parabéns! Tarefa concluída!" : "Parabéns! Fase concluída!";
      document.getElementById("phase-complete-copy").textContent = isFinalPhase
        ? `Você concluiu todas as fases de “${lesson.title}”. Seu esforço está valendo!`
        : `Você terminou “${phaseTitle}”. Pronto para avançar para a próxima fase?`;
      document.getElementById("phase-complete-meta").textContent = isFinalPhase
        ? `${phases.length} de ${phases.length} fases concluídas`
        : `${phaseNo} de ${phases.length} fases concluídas`;
      document.getElementById("btn-next-db-question").hidden = true;
      document.getElementById("btn-verify-answer").hidden = true;
      document.getElementById("btn-retry-quiz").hidden = true;
      document.getElementById("btn-complete-lesson").style.display = "none";
      const continueButton = document.getElementById("btn-continue-after-phase");
      continueButton.textContent = isFinalPhase ? "Concluir tarefa →" : `Continuar para fase ${Number(phaseNo) + 1} →`;
      continueButton.hidden = false;
    }

    function continueAfterPhase() {
      if (!state.dbLesson) return;
      if (state.dbExerciseIndex >= state.dbLesson.exercises.length - 1) {
        completeCurrentNode();
        return;
      }
      moveToDbExercise(state.dbExerciseIndex + 1);
    }

    function moveToDbExercise(nextIndex) {
      state.dbExerciseIndex = nextIndex;
      selectedQuizOption = null;
      state.dbAnswerStartedAt = performance.now();
      document.getElementById("lesson-progress").style.width = `${Math.round(((state.dbExerciseIndex + 1) / state.dbLesson.exercises.length) * 100)}%`;
      document.getElementById("lesson-challenge-stage").hidden = false;
      document.getElementById("lesson-phase-complete-stage").hidden = true;
      renderDbExercise();
      document.getElementById("quiz-feedback").style.display = "none";
      document.getElementById("btn-retry-quiz").hidden = true;
      document.getElementById("btn-next-db-question").hidden = true;
      document.getElementById("btn-continue-after-phase").hidden = true;
      document.getElementById("btn-complete-lesson").style.display = "none";
      document.getElementById("btn-verify-answer").hidden = false;
      document.getElementById("btn-verify-answer").disabled = state.dbLesson.exercises[state.dbExerciseIndex].interactionType === "matching";
    }

    async function completeCurrentNode() {
      if (state.dbLesson) {
        try {
          const trackSlug = state.currentTrackSlug || state.currentDbTrack?.slug || "biologia";
          const result = await apiRequest(`/api/lessons/${encodeURIComponent(state.dbLesson.slug)}/complete`, { method: "POST", body: "{}" });
          state.xp += Number(result.xp || 0);
          saveProgress();
          closeLesson();
          state.dbLesson = null;
          state.dbTracksLoaded = false;
          await restoreDatabaseProfile();
          await loadDatabaseTracks();
          renderHub();
          await openStudyTrack(trackSlug);
        } catch (error) {
          alert(error.message);
        }
        return;
      }
      const subj = SUBJECTS[state.currentSubject];
      const node = subj.nodes[state.activeNodeIndex];
      const currentUnlocked = state.unlockedIndex[state.currentSubject];

      if (state.activeNodeIndex === currentUnlocked) {
        state.unlockedIndex[state.currentSubject] = Math.min(subj.nodes.length, currentUnlocked + 1);
        state.xp += (node.type === "chest" ? 50 : 30);
        state.todayMins += 15;
        if (!state.todayDone) { state.todayDone = true; state.streak += 1; }
      }
      saveProgress();
      closeLesson();
      renderTrailScreen();
      if (state.unlockedIndex[state.currentSubject] === subj.nodes.length) {
        setTimeout(() => alert(`🏆 Parabéns, ${state.name}! Você fechou a Unidade 1 de ${subj.title}!`), 250);
      }
    }
