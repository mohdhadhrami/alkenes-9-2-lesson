/* ============================================================
   مشغّل YouTube التفاعلي مع 5 أسئلة مضمّنة
   - يستخدم YT IFrame API لتتبّع التشغيل
   - يوقف الفيديو عند توقيتات محددة لطرح الأسئلة
   - الإجابة الخاطئة تُرجع الفيديو 15 ثانية للوراء
   - يحفظ التقدّم في localStorage
   ============================================================ */

const VIDEO_ID = 'i7Ut3HlliSo';
const START_TIME = 7;
const STORAGE_KEY = 'alkenes_video_progress';
const REWIND_SECONDS = 15;

const interactiveQuestions = [
  {
    id: 'q1',
    time: 60,
    question: 'ما الصيغة العامة للألكينات؟',
    options: ['CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ'],
    correctIndex: 1,
    feedback: {
      correct: 'ممتاز! الألكينات تحتوي على رابطة مزدوجة واحدة لذا تفقد ذرتي هيدروجين مقارنة بالألكان المقابل.',
      incorrect: 'تذكّر: وجود الرابطة المزدوجة C=C يعني نقصان ذرتي هيدروجين.'
    }
  },
  {
    id: 'q2',
    time: 150,
    question: 'ما نوع التهجين في ذرتي الكربون المرتبطتين بالرابطة المزدوجة؟',
    options: ['sp³', 'sp²', 'sp', 'sp³d'],
    correctIndex: 1,
    feedback: {
      correct: 'صحيح! التهجين sp² يعطي زاوية 120° وشكلاً مستوياً.',
      incorrect: 'ملاحظة: الرابطة المزدوجة تتكوّن من رابطة σ ورابطة π، مما يستلزم تهجيناً محدداً.'
    }
  },
  {
    id: 'q3',
    time: 240,
    question: 'ماذا ينتج عن تفاعل الإيثين مع البروم Br₂؟',
    options: ['ثنائي بروميد الإيثان', 'كلوريد الإيثيل', 'إيثانول', 'ميثان'],
    correctIndex: 0,
    feedback: {
      correct: 'أحسنت! يحدث تفاعل إضافة عبر الرابطة المزدوجة: CH₂=CH₂ + Br₂ → CH₂BrCH₂Br',
      incorrect: 'تذكّر أن الرابطة المزدوجة تخضع لتفاعل إضافة وليس استبدال.'
    }
  },
  {
    id: 'q4',
    time: 360,
    question: 'وفق قاعدة ماركوفنيكوف، عند تفاعل CH₃CH=CH₂ مع HBr، أين ترتبط ذرة Br؟',
    options: [
      'بذرة الكربون الأكثر هيدروجيناً',
      'بذرة الكربون الأقل هيدروجيناً',
      'بأي ذرة عشوائياً',
      'لا تحدث الإضافة'
    ],
    correctIndex: 1,
    feedback: {
      correct: 'ممتاز! يرتبط الهالوجين بالكربون الأقل هيدروجيناً لتكوين الكربوكاتيون الأكثر استقراراً.',
      incorrect: 'راجع قاعدة ماركوفنيكوف: «الغني يزداد غنىً» في الهيدروجين.'
    }
  },
  {
    id: 'q5',
    time: 480,
    question: 'ما الحفّاز المستخدم في تفاعل هدرجة الألكينات؟',
    options: ['Cu', 'Pt/Ni', 'Fe', 'Zn'],
    correctIndex: 1,
    feedback: {
      correct: 'صحيح! البلاتين أو النيكل المسحوق يستخدم في درجة 150°C.',
      incorrect: 'تذكّر تطبيق هذا التفاعل في صناعة السمن النباتي من الزيوت.'
    }
  }
];

const VideoModule = (() => {
  let player = null;
  let answeredIds = new Set();
  let attempts = {};      // { qId: عدد المحاولات }
  let firstTryAll = true; // هل أجاب عن كل الأسئلة من المحاولة الأولى؟
  let score = 0;
  let pendingQuestion = null;
  let pollHandle = null;
  let videoDuration = 0;

  /* ---------- localStorage ---------- */
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      answeredIds = new Set(data.answered || []);
      attempts = data.attempts || {};
      firstTryAll = data.firstTryAll !== false;
      score = data.score || 0;
    } catch (e) {
      console.warn('Failed to load video progress', e);
    }
  }
  function saveProgress() {
    const payload = {
      answered: [...answeredIds],
      attempts,
      firstTryAll,
      score,
      updatedAt: Date.now()
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); }
    catch (e) { /* localStorage may be full; ignore */ }
  }

  /* ---------- مساعدات ---------- */
  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    const m = Math.floor(s / 60);
    const r = Math.floor(s % 60);
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function $(id) { return document.getElementById(id); }
  function getNextQuestion(currentTime) {
    return interactiveQuestions.find(q =>
      !answeredIds.has(q.id) && currentTime >= q.time && currentTime <= q.time + 1.5
    );
  }

  /* ---------- المشغّل ---------- */
  function init() {
    loadProgress();
    renderMarkers();
    renderSummary();
    updateScoreDisplay();

    if (window.YT && window.YT.Player) createPlayer();
    else window.onYouTubeIframeAPIReady = createPlayer;

    bindControls();
  }

  function createPlayer() {
    player = new YT.Player('ytPlayer', {
      videoId: VIDEO_ID,
      playerVars: {
        autoplay: 0,
        rel: 0,
        modestbranding: 1,
        controls: 0,
        disablekb: 1,
        playsinline: 1,
        cc_load_policy: 0,
        start: START_TIME,
        origin: location.origin
      },
      events: {
        onReady: onPlayerReady,
        onStateChange: onStateChange
      }
    });
  }

  function onPlayerReady() {
    videoDuration = player.getDuration() || 0;
    updateTime(START_TIME);
    startPolling();
  }

  function onStateChange(e) {
    const playPauseBtn = $('playPauseBtn');
    if (e.data === YT.PlayerState.PLAYING) {
      playPauseBtn.textContent = '⏸';
      startPolling();
    } else {
      playPauseBtn.textContent = '▶';
      if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
        stopPolling();
      }
    }
  }

  function startPolling() {
    stopPolling();
    pollHandle = setInterval(tick, 250);
  }
  function stopPolling() {
    if (pollHandle) { clearInterval(pollHandle); pollHandle = null; }
  }

  function tick() {
    if (!player || typeof player.getCurrentTime !== 'function') return;
    const t = player.getCurrentTime();
    if (!videoDuration) videoDuration = player.getDuration() || 0;
    updateTime(t);

    if (pendingQuestion) return;
    const q = getNextQuestion(t);
    if (q) {
      pendingQuestion = q;
      try { player.pauseVideo(); } catch (_) {}
      showQuestion(q);
    }
  }

  function updateTime(t) {
    const cur = $('videoTime');
    if (cur) cur.textContent = `${fmt(t)} / ${fmt(videoDuration)}`;
    const fill = $('videoProgressFill');
    if (fill && videoDuration) fill.style.width = ((t / videoDuration) * 100).toFixed(2) + '%';
  }

  /* ---------- العلامات على شريط التقدّم ---------- */
  function renderMarkers() {
    const wrap = $('videoMarkers');
    if (!wrap) return;
    wrap.innerHTML = '';
    interactiveQuestions.forEach(q => {
      const m = document.createElement('div');
      m.className = 'video-marker';
      if (answeredIds.has(q.id)) m.classList.add('answered');
      m.dataset.qid = q.id;
      m.style.right = (videoDuration ? (q.time / videoDuration) * 100 : 0).toFixed(2) + '%';
      m.title = `سؤال عند ${fmt(q.time)}`;
      wrap.appendChild(m);
    });
  }

  /* ---------- نافذة السؤال ---------- */
  function showQuestion(q) {
    const modal = $('questionModal');
    const title = $('qmTitle');
    const opts = $('qmOptions');
    const fb = $('qmFeedback');
    const submit = $('qmSubmit');
    const cont = $('qmContinue');
    const time = $('qmTime');

    title.textContent = q.question;
    time.textContent = `الزمن: ${fmt(q.time)}`;
    fb.className = 'qm-feedback';
    fb.textContent = '';
    submit.disabled = true;
    submit.hidden = false;
    cont.hidden = true;
    opts.innerHTML = '';

    let chosenIndex = -1;
    q.options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'qm-option';
      b.textContent = opt;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.addEventListener('click', () => {
        if (b.classList.contains('correct') || b.classList.contains('wrong')) return;
        opts.querySelectorAll('.qm-option').forEach(x => {
          x.classList.remove('selected');
          x.setAttribute('aria-checked', 'false');
        });
        b.classList.add('selected');
        b.setAttribute('aria-checked', 'true');
        chosenIndex = i;
        submit.disabled = false;
      });
      opts.appendChild(b);
    });

    submit.onclick = () => handleAnswer(q, chosenIndex);
    cont.onclick = () => closeAndContinue();

    modal.setAttribute('aria-hidden', 'false');
  }

  function handleAnswer(q, chosenIndex) {
    if (chosenIndex < 0) return;
    attempts[q.id] = (attempts[q.id] || 0) + 1;

    const opts = $('qmOptions').querySelectorAll('.qm-option');
    const fb = $('qmFeedback');
    const submit = $('qmSubmit');
    const cont = $('qmContinue');

    if (chosenIndex === q.correctIndex) {
      opts[chosenIndex].classList.add('correct');
      fb.textContent = '✅ ' + q.feedback.correct;
      fb.className = 'qm-feedback correct show';
      score += (attempts[q.id] === 1) ? 10 : 5;
      if (attempts[q.id] > 1) firstTryAll = false;
      answeredIds.add(q.id);
      saveProgress();
      submit.hidden = true;
      cont.hidden = false;
      cont.focus();
      updateScoreDisplay();
      renderSummary();
      renderMarkers();
      checkBadges();
      // إعلام app.js لإعادة حساب التقدم العام
      window.dispatchEvent(new CustomEvent('section:complete', { detail: { id: 'video', partial: answeredIds.size / interactiveQuestions.length } }));
    } else {
      opts[chosenIndex].classList.add('wrong');
      opts[q.correctIndex].classList.add('correct');
      fb.textContent = '❌ ' + q.feedback.incorrect + ' سيُعاد الفيديو 15 ثانية للوراء.';
      fb.className = 'qm-feedback wrong show';
      firstTryAll = false;
      saveProgress();
      submit.hidden = true;
      cont.hidden = false;
      cont.textContent = '🔁 إعادة المشاهدة';
      cont.onclick = () => rewindAndContinue(q);
      cont.focus();
    }
  }

  function rewindAndContinue(q) {
    const back = Math.max(0, q.time - REWIND_SECONDS);
    pendingQuestion = null;
    closeModal();
    try {
      player.seekTo(back, true);
      player.playVideo();
    } catch (_) {}
    // إعادة الزر لحالته الافتراضية
    $('qmContinue').textContent = 'تابع المشاهدة ▶';
  }

  function closeAndContinue() {
    pendingQuestion = null;
    closeModal();
    try { player.playVideo(); } catch (_) {}
  }

  function closeModal() {
    $('questionModal').setAttribute('aria-hidden', 'true');
  }

  /* ---------- نقاط وملخص ---------- */
  function updateScoreDisplay() {
    const el = $('videoScoreNum');
    if (el) el.textContent = score;
  }

  function renderSummary() {
    const list = $('videoSummaryList');
    if (!list) return;
    if (answeredIds.size === 0) {
      list.innerHTML = '<li>لم تُجِب عن أي سؤال بعد.</li>';
      return;
    }
    list.innerHTML = '';
    interactiveQuestions.forEach((q, i) => {
      const li = document.createElement('li');
      const tries = attempts[q.id] || 0;
      const answered = answeredIds.has(q.id);
      const cls = answered ? (tries === 1 ? 'correct' : 'wrong') : '';
      if (cls) li.className = cls;
      const status = answered
        ? (tries === 1 ? '✅ من المحاولة الأولى' : `⚠ بعد ${tries} محاولات`)
        : '⏳ لم يُحلّ بعد';
      li.textContent = `سؤال ${i + 1} (${fmt(q.time)}): ${status}`;
      list.appendChild(li);
    });
  }

  function checkBadges() {
    if (answeredIds.size === interactiveQuestions.length && firstTryAll) {
      const b = $('badgeLogical');
      if (b && !b.classList.contains('badge--earned')) {
        b.classList.remove('badge--locked');
        b.classList.add('badge--earned');
        try { localStorage.setItem('alkenes_badge_logical', '1'); } catch (_) {}
        // تنبيه عام لتحديث لوحة التقدّم
        window.dispatchEvent(new CustomEvent('badge:earned', { detail: 'logical' }));
      }
    }
  }

  /* ---------- التحكّم اليدوي ---------- */
  function bindControls() {
    const playPause = $('playPauseBtn');
    if (playPause) {
      playPause.addEventListener('click', () => {
        if (!player || pendingQuestion) return;
        const state = player.getPlayerState();
        if (state === YT.PlayerState.PLAYING) player.pauseVideo();
        else player.playVideo();
      });
    }

    const progress = $('videoProgress');
    if (progress) {
      progress.addEventListener('click', e => {
        if (!player || !videoDuration) return;
        const rect = progress.getBoundingClientRect();
        // RTL: نحسب من اليمين
        const ratio = (rect.right - e.clientX) / rect.width;
        const target = Math.max(0, Math.min(videoDuration, ratio * videoDuration));
        // تحقق ألا يتجاوز سؤالاً لم يُجَب عنه
        const upcoming = interactiveQuestions.find(q => !answeredIds.has(q.id) && q.time < target);
        if (upcoming) {
          alert(`عليك الإجابة عن السؤال عند ${fmt(upcoming.time)} قبل تجاوزه.`);
          player.seekTo(Math.max(0, upcoming.time - 2), true);
        } else {
          player.seekTo(target, true);
        }
      });
    }
  }

  /* ---------- إعادة التعيين ---------- */
  function reset() {
    answeredIds = new Set();
    attempts = {};
    firstTryAll = true;
    score = 0;
    saveProgress();
    renderSummary();
    renderMarkers();
    updateScoreDisplay();
    const b = $('badgeLogical');
    if (b) {
      b.classList.add('badge--locked');
      b.classList.remove('badge--earned');
    }
  }

  return { init, reset, getProgress: () => ({ answered: [...answeredIds], score, total: interactiveQuestions.length }) };
})();

document.addEventListener('DOMContentLoaded', () => {
  // ننتظر تحميل YT API
  if (document.getElementById('ytPlayer')) VideoModule.init();
});

// تصدير للنطاق العام لاستخدامه من app.js
window.VideoModule = VideoModule;
