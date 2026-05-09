/* ============================================================
   مشغّل الفيديو التفاعلي — 5 أنماط من الأسئلة
   - النمط 1: المطابقة (Matching) — انقر مصطلح ثم وصفه
   - النمط 2: صح أو خطأ (True/False)
   - النمط 3: اختيار من متعدد — إجابة واحدة (MCQ Single)
   - النمط 4: اختيار من متعدد — إجابات متعددة (MCQ Multiple)
   - النمط 5: تطبيقي (Application — نفس بنية MCQ Single)
   الإجابة الخاطئة → إعادة مشاهدة مقطع مراجعة → محاولة أخرى
   ============================================================ */

(function () {
  'use strict';

  /* ================================================================
     بيانات الفيديوين التفاعليين
     ================================================================ */
  const IVID_CONFIGS = {

    /* ── فيديو 1: بعد الحصة الأولى — طرق تحضير الألكينات ── */
    ivid1: {
      videoId: 'i7Ut3HlliSo',
      startSeconds: 17,
      title: 'طرق تحضير الألكينات',
      storageKey: 'alkenes_ivid1_v1',
      questions: [
        {
          id: 'v1q1',
          triggerTime: 55,
          reviewStart: 35,
          reviewEnd: 54,
          type: 'matching',
          title: 'صِل كلّ طريقة تحضير بالمادة الأولية أو الشرط المناسب',
          pairs: [
            { term: 'التكسير',       desc: 'ألكانات طويلة + Al₂O₃ / حرارة' },
            { term: 'حذف HX',        desc: 'هالوجينوألكانات + NaOH الكحولية' },
            { term: 'نزع الماء',      desc: 'كحولات + H₂SO₄ عند 170°C' },
            { term: 'الصيغة العامة', desc: 'CₙH₂ₙ للألكينات' }
          ],
          correctFeedback:   '✅ رائع! أتقنت طرق التحضير الثلاث ومعادلاتها.',
          incorrectFeedback: '❌ راجع جدول طرق التحضير — لكل طريقة مادتها الأولية.'
        },
        {
          id: 'v1q2',
          triggerTime: 115,
          reviewStart: 93,
          reviewEnd: 114,
          type: 'true_false',
          title: 'الألكينات مركّبات مشبعة لأن رابطتها المزدوجة C=C تُشبع قدرة الكربون على الارتباط.',
          correctAnswer: false,
          correctFeedback:   '✅ صحيح أنها خاطئة! الألكينات غير مشبعة (Unsaturated) بسبب وجود الرابطة المزدوجة.',
          incorrectFeedback: '❌ العكس صحيح — وجود C=C يجعلها غير مشبعة. راجع الخصائص الأساسية.'
        },
        {
          id: 'v1q3',
          triggerTime: 185,
          reviewStart: 163,
          reviewEnd: 184,
          type: 'mcq_single',
          title: 'ما المادة الناتجة عند تسخين CH₃CH₂OH مع H₂SO₄ المركّز عند 170°C؟',
          options: [
            { text: 'الإيثان CH₃CH₃',           correct: false },
            { text: 'الإيثين CH₂=CH₂',           correct: true  },
            { text: 'ثنائي الإيثيل إيثر C₂H₅OC₂H₅', correct: false },
            { text: 'حمض الإيثانويك CH₃COOH',     correct: false }
          ],
          correctFeedback:   '✅ ممتاز! نزع الماء من الإيثانول بوجود H₂SO₄ عند 170°C ينتج الإيثين (CH₂=CH₂).',
          incorrectFeedback: '❌ راجع تفاعل نزع الماء: H₂SO₄ عند 170°C ينتج ألكيناً — الإيثر يحتاج 140°C فقط.'
        },
        {
          id: 'v1q4',
          triggerTime: 265,
          reviewStart: 243,
          reviewEnd: 264,
          type: 'mcq_multiple',
          title: 'أيّ من الخصائص التالية تنطبق على الألكينات؟ اختر جميع الإجابات الصحيحة.',
          options: [
            { text: 'صيغتها العامة CₙH₂ₙ',                  correct: true  },
            { text: 'التهجين sp² عند ذرتي C=C',             correct: true  },
            { text: 'يُزيلون لون محلول البروم البنّي',       correct: true  },
            { text: 'تفاعلها الرئيسي استبدال ضوئي مع X₂',  correct: false },
            { text: 'التهجين sp³ لجميع ذرات الكربون',       correct: false }
          ],
          correctFeedback:   '✅ أحسنت! الصيغة CₙH₂ₙ، التهجين sp²، وتأثير البروم — ثلاثة فروق جوهرية عن الألكانات.',
          incorrectFeedback: '❌ راجع: الألكينات غير مشبعة → تفاعل إضافة لا استبدال → sp² ليس sp³.'
        },
        {
          id: 'v1q5',
          triggerTime: 345,
          reviewStart: 323,
          reviewEnd: 344,
          type: 'application',
          title: 'لديك المادة CH₃CH₂CH₂Cl (1-كلوروبروبان). ما أفضل طريقة لتحضير البروبين CH₃CH=CH₂ منها؟',
          options: [
            { text: 'تسخينه مع الماء المقطّر فقط',                           correct: false },
            { text: 'تسخينه مع NaOH الكحولية — حذف HCl',                    correct: true  },
            { text: 'أكسدته بواسطة KMnO₄ الحمضي',                           correct: false },
            { text: 'إضافة H₂ إليه بوجود Pt لتحويله لألكان ثم تكسيره',      correct: false }
          ],
          correctFeedback:   '✅ تطبيق رائع! حذف HCl من الهالوجينوألكان بـ NaOH الكحولية ينتج ألكيناً محدداً.',
          incorrectFeedback: '❌ فكّر: أيّ طريقة تُعطيك ألكيناً محدداً؟ «حذف HX» من الهالوجينوألكان هي الجواب.'
        }
      ]
    },

    /* ── فيديو 2: بعد الحصة الثالثة — الآلية الإلكتروفيلية ── */
    ivid2: {
      videoId: 'QwLGJJAG2lY',
      startSeconds: 11,
      title: 'آلية الإضافة الإلكتروفيلية',
      storageKey: 'alkenes_ivid2_v1',
      questions: [
        {
          id: 'v2q1',
          triggerTime: 52,
          reviewStart: 30,
          reviewEnd: 51,
          type: 'matching',
          title: 'صِل كلّ مصطلح بتعريفه الصحيح',
          pairs: [
            { term: 'إلكتروفيل',    desc: 'محبّ الإلكترون — شحنة موجبة أو نقص إلكتروني' },
            { term: 'نيوكليوفيل',   desc: 'محبّ النواة — إلكترونات حرة أو شحنة سالبة' },
            { term: 'كاتيون كربوني', desc: 'C⁺ — وسيط غير مستقر في مسار التفاعل' },
            { term: 'رابطة π',      desc: 'الأضعف في C=C — تنكسر بشكل غير متجانس أولاً' }
          ],
          correctFeedback:   '✅ ممتاز! أتقنت مصطلحات الآلية الإلكتروفيلية الأربعة.',
          incorrectFeedback: '❌ راجع بطاقات المفاهيم: الإلكتروفيل يسعى للإلكترونات، النيوكليوفيل يعطيها.'
        },
        {
          id: 'v2q2',
          triggerTime: 115,
          reviewStart: 93,
          reviewEnd: 114,
          type: 'true_false',
          title: 'الانشطار المتجانس ينتج أيوناً موجباً وأيوناً سالباً.',
          correctAnswer: false,
          correctFeedback:   '✅ صحيح أنها خاطئة! المتجانس ينتج جذوراً حرة، أما الأيونات فهي ناتج الانشطار غير المتجانس.',
          incorrectFeedback: '❌ الأيونات ناتج الانشطار غير المتجانس — في المتجانس كل ذرة تأخذ إلكتروناً واحداً ← جذر حر.'
        },
        {
          id: 'v2q3',
          triggerTime: 180,
          reviewStart: 158,
          reviewEnd: 179,
          type: 'mcq_single',
          title: 'ما الوسيط الذي يتكوّن في الخطوة الأولى من إضافة HBr على الإيثين CH₂=CH₂؟',
          options: [
            { text: 'جذر حر •CH₂CH₃',                          correct: false },
            { text: 'كاتيون كربوني ⁺CH₂–CH₃',                   correct: true  },
            { text: 'أيون Br⁻ فقط بلا وسيط كربوني',            correct: false },
            { text: 'جزيء HBr متعادل مرتبط بالإيثين',          correct: false }
          ],
          correctFeedback:   '✅ ممتاز! تنكسر π وH–Br بشكل غير متجانس → الكاتيون ⁺CH₂CH₃ + Br⁻ — هذا وسيط الخطوة الأولى.',
          incorrectFeedback: '❌ راجع خطوات الآلية: ماذا يُنتج انكسار π وH–Br بشكل غير متجانس معاً في نفس الوقت؟'
        },
        {
          id: 'v2q4',
          triggerTime: 250,
          reviewStart: 228,
          reviewEnd: 249,
          type: 'mcq_multiple',
          title: 'أيّ من التالي صحيح عن الانشطار غير المتجانس؟ اختر جميع الصحيحات.',
          options: [
            { text: 'كلا إلكتروني الرابطة ينتقلان لذرة واحدة', correct: true  },
            { text: 'ينتج أيوناً موجباً (+) وآخر سالباً (−)',   correct: true  },
            { text: 'يحدث في وسط قطبي بدون الحاجة لضوء UV',   correct: true  },
            { text: 'كل ذرة تأخذ إلكتروناً واحداً',            correct: false },
            { text: 'ينتج جذوراً حرة تحمل إلكتروناً وحيداً',  correct: false }
          ],
          correctFeedback:   '✅ ممتاز! غير المتجانس: إلكترونان لذرة واحدة → أيونات → في وسط قطبي. الخيارات 4 و5 تصف المتجانس.',
          incorrectFeedback: '❌ قارن: غير المتجانس=(إلكترونان لذرة واحدة→أيونات)، المتجانس=(إلكترون لكل ذرة→جذور).'
        },
        {
          id: 'v2q5',
          triggerTime: 335,
          reviewStart: 313,
          reviewEnd: 334,
          type: 'application',
          title: 'عند إضافة HBr على البروبين CH₃–CH=CH₂ وفق قاعدة ماركوفنيكوف، ما المنتج الرئيسي؟',
          options: [
            { text: 'CH₃–CHBr–CH₃  (2-بروموبروبان)',   correct: true  },
            { text: 'CH₃–CH₂–CH₂Br  (1-بروموبروبان)',  correct: false },
            { text: 'CH₂Br–CH=CH₂  (إضافة على C1)',    correct: false },
            { text: 'CH₃–CBr₂–CH₃  (إضافة ثنائية)',    correct: false }
          ],
          correctFeedback:   '✅ تطبيق ممتاز! H⁺ على C1 → كاتيون ثانوي أكثر استقراراً عند C2 → Br⁻ على C2 → 2-بروموبروبان.',
          incorrectFeedback: '❌ طبّق ماركوفنيكوف: H⁺ على C الأكثر هيدروجيناً → أكثر كاتيون استقراراً → Br⁻ على الكاتيون.'
        }
      ]
    }
  };

  /* ================================================================
     الحالة الداخلية
     ================================================================ */
  const players = {};   // { ivid1: YT.Player, ... }
  const states  = {};   // { ivid1: { answered, currentQ, inReview, ... }, ... }

  /* ================================================================
     تهيئة جميع المشغّلات
     ================================================================ */
  function initAll() {
    Object.keys(IVID_CONFIGS).forEach(key => {
      if (document.getElementById('yt-' + key)) initPlayer(key);
    });
  }

  function initPlayer(key) {
    const cfg = IVID_CONFIGS[key];
    const state = {
      answered: {},    // { qId: { attempts: N } }
      currentQ:  null,
      inReview:  false,
      reviewQ:   null,
      pollHandle: null,
      duration:  0
    };

    // استعادة التقدّم
    try {
      const saved = JSON.parse(localStorage.getItem(cfg.storageKey) || '{}');
      if (saved.answered) state.answered = saved.answered;
    } catch (_) {}

    states[key] = state;
    renderMarkers(key);

    players[key] = new YT.Player('yt-' + key, {
      videoId: cfg.videoId,
      playerVars: {
        autoplay: 0, rel: 0, modestbranding: 1, controls: 1,
        playsinline: 1, enablejsapi: 1,
        start: cfg.startSeconds,
        origin: location.origin
      },
      events: {
        onReady:       e  => onReady(key, e),
        onStateChange: e  => onStateChange(key, e)
      }
    });
  }

  /* ================================================================
     أحداث المشغّل
     ================================================================ */
  function onReady(key, e) {
    states[key].duration = e.target.getDuration() || 0;
    renderMarkers(key);
    // إذا كانت كل الأسئلة محلولة مسبقاً، أظهر النتائج مباشرة
    const cfg = IVID_CONFIGS[key];
    const answered = states[key].answered;
    if (cfg.questions.every(q => answered[q.id])) showResults(key);
  }

  function onStateChange(key, e) {
    if (e.data === YT.PlayerState.PLAYING) startPolling(key);
    else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) stopPolling(key);
  }

  /* ================================================================
     حلقة الاستطلاع — يتحقّق من الوقت كلّ 350ms
     ================================================================ */
  function startPolling(key) {
    stopPolling(key);
    states[key].pollHandle = setInterval(() => tick(key), 350);
  }

  function stopPolling(key) {
    const h = states[key].pollHandle;
    if (h) { clearInterval(h); states[key].pollHandle = null; }
  }

  function tick(key) {
    const player = players[key];
    const state  = states[key];
    if (!player || typeof player.getCurrentTime !== 'function') return;
    if (state.currentQ) return;

    const t = player.getCurrentTime();
    if (!state.duration) state.duration = player.getDuration() || 0;

    // إذا كنا في وضع المراجعة، ننتظر نهاية مقطع المراجعة
    if (state.inReview && state.reviewQ) {
      if (t >= state.reviewQ.reviewEnd) {
        state.inReview = false;
        try { player.pauseVideo(); } catch (_) {}
        showQuestion(key, state.reviewQ);
      }
      return;
    }

    // تحقّق من توقيت كل سؤال
    const cfg = IVID_CONFIGS[key];
    for (const q of cfg.questions) {
      if (state.answered[q.id]) continue;
      if (t >= q.triggerTime) {
        try { player.pauseVideo(); } catch (_) {}
        showQuestion(key, q);
        return;
      }
    }
  }

  /* ================================================================
     عرض السؤال
     ================================================================ */
  function showQuestion(key, q) {
    const state  = states[key];
    state.currentQ = q;

    const overlay = document.getElementById(key + '-overlay');
    if (!overlay) return;

    const cfg   = IVID_CONFIGS[key];
    const qIdx  = cfg.questions.indexOf(q) + 1;
    const total = cfg.questions.length;
    const progress = Math.round(((qIdx - 1) / total) * 100);
    const isRetry = state.inReview;

    overlay.innerHTML =
      '<div class="ivid-qbox" role="document">' +
        '<div class="ivid-qbox-header">' +
          '<span class="ivid-badge-q">سؤال ' + qIdx + ' / ' + total + '</span>' +
          '<span class="ivid-type-pill">' + typeName(q.type) + '</span>' +
        '</div>' +
        '<div class="ivid-prog-bar"><div class="ivid-prog-fill" style="width:' + progress + '%"></div></div>' +
        (isRetry ? '<div class="ivid-retry-note">🔁 شاهدت المقطع مجدداً — هذه محاولتك الثانية.</div>' : '') +
        '<p class="ivid-q-text">' + escHtml(q.title) + '</p>' +
        '<div id="' + key + '-body"></div>' +
        '<div class="ivid-feedback" id="' + key + '-fb"></div>' +
        '<div class="ivid-actions" id="' + key + '-act"></div>' +
      '</div>';

    overlay.classList.remove('hidden');
    buildBody(key, q);

    const first = overlay.querySelector('button, input');
    if (first) setTimeout(() => first.focus(), 60);
  }

  function typeName(t) {
    const map = {
      matching:     '🔗 مطابقة',
      true_false:   '✅❌ صح/خطأ',
      mcq_single:   '🔵 اختيار واحد',
      mcq_multiple: '☑️ متعددة',
      application:  '🧪 تطبيقي'
    };
    return map[t] || t;
  }

  function escHtml(s) {
    return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ================================================================
     بناء جسم السؤال حسب النمط
     ================================================================ */
  function buildBody(key, q) {
    if      (q.type === 'matching')     buildMatching(key, q);
    else if (q.type === 'true_false')   buildTF(key, q);
    else                                buildMCQ(key, q, q.type === 'mcq_multiple');
  }

  /* ── المطابقة ── */
  function buildMatching(key, q) {
    const body    = document.getElementById(key + '-body');
    const actions = document.getElementById(key + '-act');
    if (!body) return;

    // خلط الأوصاف
    const shuffled = q.pairs
      .map((p, i) => ({ desc: p.desc, origIdx: i }))
      .sort(() => Math.random() - 0.5);

    let selectedTermIdx = null;
    let wrongCount      = 0;
    let matchedCount    = 0;

    body.innerHTML =
      '<div class="ivid-match-wrap">' +
        '<div class="ivid-match-col" id="' + key + '-terms">' +
          q.pairs.map((p, i) =>
            '<button class="ivid-match-btn ivid-term" data-idx="' + i + '">' + escHtml(p.term) + '</button>'
          ).join('') +
        '</div>' +
        '<div class="ivid-match-col" id="' + key + '-descs">' +
          shuffled.map((s, i) =>
            '<button class="ivid-match-btn ivid-desc" data-orig="' + s.origIdx + '">' + escHtml(s.desc) + '</button>'
          ).join('') +
        '</div>' +
      '</div>' +
      '<p class="ivid-hint-txt">اضغط مصطلحاً ثم اضغط وصفه</p>';

    actions.innerHTML = '';

    // ربط المصطلحات
    body.querySelectorAll('.ivid-term').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('matched-ok') || btn.disabled) return;
        body.querySelectorAll('.ivid-term').forEach(b => b.classList.remove('sel'));
        btn.classList.add('sel');
        selectedTermIdx = parseInt(btn.dataset.idx, 10);
      });
    });

    // ربط الأوصاف
    body.querySelectorAll('.ivid-desc').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.classList.contains('matched-ok') || btn.disabled) return;
        if (selectedTermIdx === null) return;

        const descOrigIdx = parseInt(btn.dataset.orig, 10);
        const termBtn = body.querySelector('.ivid-term[data-idx="' + selectedTermIdx + '"]');

        if (selectedTermIdx === descOrigIdx) {
          // صحيح
          termBtn.classList.remove('sel');
          termBtn.classList.add('matched-ok');
          termBtn.disabled = true;
          btn.classList.add('matched-ok');
          btn.disabled = true;
          selectedTermIdx = null;
          matchedCount++;

          if (matchedCount === q.pairs.length) {
            showFeedback(key, true, q.correctFeedback);
            addContinueBtn(key, true, wrongCount);
          }
        } else {
          // خطأ
          wrongCount++;
          termBtn.classList.add('sel-wrong');
          btn.classList.add('sel-wrong');
          showFeedback(key, false, q.incorrectFeedback, true);
          setTimeout(() => {
            termBtn.classList.remove('sel-wrong', 'sel');
            btn.classList.remove('sel-wrong');
            selectedTermIdx = null;
          }, 900);
        }
      });
    });
  }

  /* ── صح / خطأ ── */
  function buildTF(key, q) {
    const body    = document.getElementById(key + '-body');
    const actions = document.getElementById(key + '-act');
    if (!body) return;

    body.innerHTML =
      '<div class="ivid-tf-row">' +
        '<button class="ivid-tf-btn" id="' + key + '-tf-t">✅ صحيح</button>' +
        '<button class="ivid-tf-btn" id="' + key + '-tf-f">❌ خطأ</button>' +
      '</div>';
    actions.innerHTML = '';

    const handle = val => {
      const isCorrect = (val === q.correctAnswer);
      const tBtn = document.getElementById(key + '-tf-t');
      const fBtn = document.getElementById(key + '-tf-f');
      tBtn.disabled = fBtn.disabled = true;
      (q.correctAnswer ? tBtn : fBtn).classList.add('tf-correct');
      if (!isCorrect) (val ? tBtn : fBtn).classList.add('tf-wrong');
      showFeedback(key, isCorrect, isCorrect ? q.correctFeedback : q.incorrectFeedback);
      addContinueBtn(key, isCorrect, isCorrect ? 0 : 1);
    };

    document.getElementById(key + '-tf-t').addEventListener('click', () => handle(true));
    document.getElementById(key + '-tf-f').addEventListener('click', () => handle(false));
  }

  /* ── اختيار (واحد أو متعدد) ── */
  function buildMCQ(key, q, multiple) {
    const body    = document.getElementById(key + '-body');
    const actions = document.getElementById(key + '-act');
    if (!body) return;

    body.innerHTML =
      '<div class="ivid-opts" id="' + key + '-opts">' +
        q.options.map((opt, i) =>
          '<button class="ivid-opt" data-idx="' + i + '" role="' + (multiple ? 'checkbox' : 'radio') + '" aria-checked="false">' +
            (multiple ? '<span class="ivid-cb"></span>' : '') +
            '<span>' + escHtml(opt.text) + '</span>' +
          '</button>'
        ).join('') +
      '</div>';

    const selected = new Set();

    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'ivid-btn ivid-btn-primary';
    confirmBtn.textContent = 'تحقّق ✔';
    confirmBtn.disabled = true;
    actions.innerHTML = '';
    actions.appendChild(confirmBtn);

    body.querySelectorAll('.ivid-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const idx = parseInt(btn.dataset.idx, 10);

        if (multiple) {
          if (selected.has(idx)) {
            selected.delete(idx);
            btn.classList.remove('sel');
            btn.setAttribute('aria-checked', 'false');
            const cb = btn.querySelector('.ivid-cb');
            if (cb) cb.textContent = '';
          } else {
            selected.add(idx);
            btn.classList.add('sel');
            btn.setAttribute('aria-checked', 'true');
            const cb = btn.querySelector('.ivid-cb');
            if (cb) cb.textContent = '✓';
          }
        } else {
          body.querySelectorAll('.ivid-opt').forEach(b => {
            b.classList.remove('sel');
            b.setAttribute('aria-checked', 'false');
          });
          btn.classList.add('sel');
          btn.setAttribute('aria-checked', 'true');
          selected.clear();
          selected.add(idx);
        }
        confirmBtn.disabled = selected.size === 0;
      });
    });

    confirmBtn.addEventListener('click', () => {
      body.querySelectorAll('.ivid-opt').forEach(b => b.disabled = true);
      confirmBtn.disabled = true;

      let isCorrect;
      if (multiple) {
        const correctSet = new Set(q.options.map((o, i) => o.correct ? i : -1).filter(i => i >= 0));
        isCorrect = correctSet.size === selected.size && [...selected].every(i => q.options[i].correct);
      } else {
        isCorrect = selected.size === 1 && q.options[[...selected][0]].correct;
      }

      // إظهار التمييز
      q.options.forEach((opt, i) => {
        const btn = body.querySelector('.ivid-opt[data-idx="' + i + '"]');
        if (!btn) return;
        if (opt.correct) btn.classList.add('opt-correct');
        else if (selected.has(i)) btn.classList.add('opt-wrong');
      });

      showFeedback(key, isCorrect, isCorrect ? q.correctFeedback : q.incorrectFeedback);
      addContinueBtn(key, isCorrect, isCorrect ? 0 : 1);
    });
  }

  /* ================================================================
     التغذية الراجعة
     ================================================================ */
  function showFeedback(key, isCorrect, msg, partial) {
    const fb = document.getElementById(key + '-fb');
    if (!fb) return;
    fb.textContent = msg;
    fb.className = 'ivid-feedback show ivid-fb-' + (isCorrect ? 'ok' : (partial ? 'hint' : 'err'));
  }

  /* ================================================================
     زرّ الاستمرار / إعادة المشاهدة
     ================================================================ */
  function addContinueBtn(key, isCorrect, wrongCount) {
    const actions = document.getElementById(key + '-act');
    if (!actions) return;
    const existing = actions.querySelector('.ivid-continue');
    if (existing) existing.remove();

    const btn = document.createElement('button');
    btn.className = 'ivid-btn ivid-btn-primary ivid-continue';
    btn.textContent = isCorrect ? 'تابع المشاهدة ▶' : '🔁 شاهد المقطع مجدداً';

    btn.addEventListener('click', () => {
      const q      = states[key].currentQ;
      const player = players[key];
      const overlay = document.getElementById(key + '-overlay');

      if (isCorrect) {
        const prevAttempts = (states[key].answered[q.id] || {}).attempts || 0;
        states[key].answered[q.id] = {
          attempts: prevAttempts + (wrongCount > 0 ? 2 : 1)
        };
        states[key].currentQ = null;
        states[key].inReview = false;
        states[key].reviewQ  = null;
        saveState(key);
        overlay.classList.add('hidden');
        renderMarkers(key);

        const cfg = IVID_CONFIGS[key];
        if (cfg.questions.every(qq => states[key].answered[qq.id])) {
          showResults(key);
        } else {
          try { player.playVideo(); } catch (_) {}
        }
      } else {
        states[key].inReview = true;
        states[key].reviewQ  = q;
        states[key].currentQ = null;
        overlay.classList.add('hidden');
        try {
          player.seekTo(q.reviewStart, true);
          player.playVideo();
        } catch (_) {}
      }
    });

    actions.appendChild(btn);
  }

  /* ================================================================
     علامات التقدّم على شريط الوقت
     ================================================================ */
  function renderMarkers(key) {
    const track = document.getElementById(key + '-track');
    if (!track) return;
    const cfg     = IVID_CONFIGS[key];
    const state   = states[key];
    const dur     = (state && state.duration) || 600;

    track.innerHTML = cfg.questions.map((q, i) => {
      const pct      = Math.min(98, (q.triggerTime / dur) * 100).toFixed(1);
      const answered = state && state.answered[q.id];
      const cls      = answered ? (answered.attempts <= 1 ? 'mk-ok' : 'mk-retry') : '';
      return '<span class="ivid-marker ' + cls + '" style="right:' + pct + '%" title="سؤال ' + (i + 1) + '"></span>';
    }).join('');
  }

  /* ================================================================
     لوحة النتائج النهائية
     ================================================================ */
  function showResults(key) {
    const cfg    = IVID_CONFIGS[key];
    const state  = states[key];
    const total  = cfg.questions.length;
    const firstTryCount = cfg.questions.filter(q => (state.answered[q.id] || {}).attempts <= 1).length;
    const pct    = Math.round((firstTryCount / total) * 100);

    const resultsEl = document.getElementById(key + '-results');
    if (!resultsEl) return;

    const rows = cfg.questions.map((q, i) => {
      const ans   = state.answered[q.id] || {};
      const tries = ans.attempts || 1;
      const cls   = tries <= 1 ? 'row-ok' : 'row-retry';
      const label = tries <= 1 ? '✅ من المحاولة الأولى' : '⚠️ بعد مراجعة المقطع';
      return '<div class="ivid-row ' + cls + '"><span class="ivid-dot"></span>' +
             '<span>سؤال ' + (i + 1) + ': ' + typeName(q.type) + ' — ' + label + '</span></div>';
    }).join('');

    resultsEl.innerHTML =
      '<div class="ivid-res-inner">' +
        '<h3>🎉 أنهيت الفيديو التفاعلي!</h3>' +
        '<p class="ivid-res-sub">' + escHtml(cfg.title) + '</p>' +
        '<div class="ivid-ring" style="--pct:' + pct + '">' +
          '<div class="ivid-ring-hole"><span class="ivid-ring-pct">' + pct + '%</span></div>' +
        '</div>' +
        '<p class="ivid-res-stat"><strong>' + firstTryCount + '</strong> من <strong>' + total + '</strong> أسئلة من المحاولة الأولى</p>' +
        '<div class="ivid-summary">' + rows + '</div>' +
        (pct === 100 ? '<div class="ivid-perfect">🏅 إجابات مثالية — أحسنت على كلّ خطوة!</div>' : '') +
      '</div>';

    resultsEl.classList.remove('hidden');
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'center' });

    window.dispatchEvent(new CustomEvent('ivid:complete', { detail: { key, pct } }));
  }

  /* ================================================================
     حفظ الحالة
     ================================================================ */
  function saveState(key) {
    try {
      localStorage.setItem(
        IVID_CONFIGS[key].storageKey,
        JSON.stringify({ answered: states[key].answered })
      );
    } catch (_) {}
  }

  /* ================================================================
     تسلسل الإقلاع مع YouTube IFrame API
     ================================================================ */
  function bootstrap() {
    if (typeof YT !== 'undefined' && YT.Player) {
      initAll();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prev === 'function') prev();
        initAll();
      };
    }
  }

  document.addEventListener('DOMContentLoaded', bootstrap);

})();
