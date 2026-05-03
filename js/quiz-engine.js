/* ============================================================
   محرّك التقييم النهائي
   - 12 سؤالاً (6 MCQ + 2 صح/خطأ + 2 إكمال + 2 مقالي)
   - مدة 15 دقيقة (مؤقّت تنازلي)
   - مراجعة قبل التسليم + إعادة المحاولة بعد 24 ساعة
   ============================================================ */

const QUIZ_KEY = 'alkenes_quiz_state';
const QUIZ_LAST = 'alkenes_quiz_last_attempt';
const QUIZ_RESULT = 'alkenes_quiz_result';
const RETRY_HOURS = 24;
const TOTAL_TIME = 15 * 60; // ثواني

const finalQuiz = [
  {
    id: 'fq1',
    type: 'mcq',
    q: 'أي المركبات التالية يُعدّ ألكيناً؟',
    options: ['C₂H₆', 'C₃H₈', 'C₄H₈', 'C₅H₁₂'],
    correct: 2,
    points: 4,
    feedback: 'الألكينات صيغتها CₙH₂ₙ — فقط C₄H₈ تنطبق عليها.'
  },
  {
    id: 'fq2',
    type: 'mcq',
    q: 'الناتج الرئيسي لتفاعل 2-ميثيل بروب-1-ين مع HCl هو:',
    options: [
      '1-كلورو-2-ميثيل بروبان',
      '2-كلورو-2-ميثيل بروبان',
      'كلورو إيثان',
      'كلورو ميثان'
    ],
    correct: 1,
    points: 4,
    feedback: 'حسب قاعدة ماركوفنيكوف، يرتبط Cl بالكربون الأقل هيدروجيناً → كربوكاتيون ثلاثي مستقر.'
  },
  {
    id: 'fq3',
    type: 'mcq',
    q: 'ما الحفّاز المستخدم في إماهة الإيثين لإنتاج الإيثانول صناعياً؟',
    options: ['Pt', 'Ni', 'H₃PO₄', 'Cu'],
    correct: 2,
    points: 4,
    feedback: 'حمض الفوسفوريك المركّز عند 300°C و 60 atm.'
  },
  {
    id: 'fq4',
    type: 'mcq',
    q: 'ماذا يتكوّن عند بلمرة الإيثين؟',
    options: [
      'بولي إيثيلين',
      'بولي فينيل كلوريد',
      'بولي بروبيلين',
      'بولي ستايرين'
    ],
    correct: 0,
    points: 4,
    feedback: 'بلمرة n CH₂=CH₂ → (—CH₂—CH₂—)ₙ.'
  },
  {
    id: 'fq5',
    type: 'mcq',
    q: 'لماذا يعتبر تفاعل الألكينات مع برمنجنات البوتاسيوم اختباراً مميزاً؟',
    options: [
      'لون البرمنجنات يختفي بسبب الاختزال',
      'يكوّن غازاً ملوّناً',
      'يعطي رائحة مميزة',
      'يحدث انفجار خفيف'
    ],
    correct: 0,
    points: 4,
    feedback: 'يختفي اللون البنفسجي للـ KMnO₄ مع تكوّن ثنائي ألكوهول.'
  },
  {
    id: 'fq6',
    type: 'mcq',
    q: 'ما زاوية الرابطة C—C—H حول الرابطة المزدوجة في الإيثين؟',
    options: ['90°', '109.5°', '120°', '180°'],
    correct: 2,
    points: 4,
    feedback: 'التهجين sp² يعطي زاوية 120° بنية مستوية.'
  },
  {
    id: 'fq7',
    type: 'tf',
    q: 'تتفاعل الألكينات مع برمنجنات البوتاسيوم المخففة الباردة لتكوين ثنائي ألكوهول.',
    correct: true,
    points: 3,
    feedback: 'صحيح — هذا اختبار باير لتمييز الألكينات.'
  },
  {
    id: 'fq8',
    type: 'tf',
    q: 'الألكينات أكثر استقراراً من الألكانات بسبب الرابطة π.',
    correct: false,
    points: 3,
    feedback: 'بل العكس: الرابطة π أضعف من σ، مما يجعل الألكينات أكثر تفاعلاً.'
  },
  {
    id: 'fq9',
    type: 'fill',
    q: 'أكمل المعادلة: CH₂=CH₂ + H₂O →(H₃PO₄)→ ____',
    accepts: ['CH3CH2OH', 'CH₃CH₂OH', 'C2H5OH', 'C₂H₅OH', 'إيثانول', 'ايثانول'],
    points: 5,
    feedback: 'الناتج هو إيثانول (CH₃CH₂OH) عبر إماهة الإيثين.'
  },
  {
    id: 'fq10',
    type: 'fill',
    q: 'أكمل: CH₃—CH=CH₂ + HBr → ____ (الناتج الرئيسي وفق ماركوفنيكوف)',
    accepts: [
      'CH3CHBrCH3', 'CH₃CHBrCH₃',
      'CH3-CHBr-CH3', '2-بروموبروبان', '٢-بروموبروبان', '2-bromopropane'
    ],
    points: 5,
    feedback: '2-بروموبروبان: يرتبط Br بالكربون الأوسط (الأقل هيدروجيناً).'
  },
  {
    id: 'fq11',
    type: 'essay',
    q: 'اشرح آلية تفاعل الإضافة الإلكتروفيلية بين البروبين وHBr في خطوات واضحة، مبرّراً تكوين الناتج الرئيسي.',
    rubric: [
      'ذكر هجوم إلكترونات الرابطة π على H⁺ (نقطتان)',
      'تكوين كربوكاتيون ثانوي أكثر استقراراً (نقطتان)',
      'هجوم Br⁻ على الكربون الموجب وتكوين الناتج (نقطة)'
    ],
    points: 5,
    feedback: 'الإجابة المثالية تُغطي الخطوات الثلاث وتُبرّر الاستقرار النسبي للكربوكاتيون.'
  },
  {
    id: 'fq12',
    type: 'essay',
    q: 'قارن بين الألكان والألكين من حيث: (أ) الصيغة العامة، (ب) نوع التهجين، (ج) القابلية للتفاعل، مع مثال صناعي عُماني واحد لكل منهما.',
    rubric: [
      'صيغة عامة لكل منهما (نقطة)',
      'التهجين sp³ مقابل sp² (نقطة)',
      'الفرق في النشاط الكيميائي (نقطة)',
      'مثال صناعي عُماني (نقطتان)'
    ],
    points: 5,
    feedback: 'مثال: مصفاة صحار للألكانات، البتروكيماويات في صحار/صلالة لإنتاج الإيثيلين والبروبيلين.'
  }
];

const QuizEngine = (() => {
  let state = null;
  let timerHandle = null;

  /* ---------- منطق المؤقّت والحالة ---------- */
  function freshState() {
    return {
      idx: 0,
      answers: {},      // { qid: answer }
      remaining: TOTAL_TIME,
      startedAt: Date.now()
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(QUIZ_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) { return null; }
  }
  function saveState() {
    try { localStorage.setItem(QUIZ_KEY, JSON.stringify(state)); } catch (_) {}
  }
  function clearState() {
    try { localStorage.removeItem(QUIZ_KEY); } catch (_) {}
  }

  function canRetry() {
    const last = parseInt(localStorage.getItem(QUIZ_LAST) || '0', 10);
    if (!last) return true;
    return (Date.now() - last) >= RETRY_HOURS * 3600 * 1000;
  }
  function timeUntilRetry() {
    const last = parseInt(localStorage.getItem(QUIZ_LAST) || '0', 10);
    const ready = last + RETRY_HOURS * 3600 * 1000;
    const ms = ready - Date.now();
    if (ms <= 0) return null;
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h} ساعة و${m} دقيقة`;
  }

  function $(id) { return document.getElementById(id); }

  /* ---------- بدء الاختبار ---------- */
  function init() {
    const intro = $('quizIntro');
    const arena = $('quizArena');
    const review = $('quizReview');
    const result = $('quizResult');
    if (!intro) return;

    // اختبر إن كانت هناك نتيجة سابقة
    const lastResult = JSON.parse(localStorage.getItem(QUIZ_RESULT) || 'null');
    const cooldown = $('quizCooldown');
    if (!canRetry()) {
      const remaining = timeUntilRetry();
      cooldown.hidden = false;
      cooldown.textContent = `⏳ بقي على إعادة المحاولة: ${remaining}`;
      const startBtn = $('startQuizBtn');
      startBtn.disabled = true;
      startBtn.textContent = 'الإعادة بعد ' + remaining;
    }

    $('startQuizBtn').addEventListener('click', start);
    $('qPrev').addEventListener('click', prev);
    $('qNext').addEventListener('click', next);
    $('qReview').addEventListener('click', showReview);
    $('qSubmit').addEventListener('click', () => submit(false));
    $('reviewBack').addEventListener('click', () => {
      $('quizReview').hidden = true;
      $('quizArena').hidden = false;
    });
    $('reviewSubmit').addEventListener('click', () => submit(true));
    $('resultRetry').addEventListener('click', () => {
      // يسمح بالإعادة فقط إذا انقضت 24 ساعة
      if (!canRetry()) {
        alert('يمكنك إعادة المحاولة بعد ' + timeUntilRetry());
        return;
      }
      clearState();
      $('quizResult').hidden = true;
      $('quizIntro').hidden = false;
    });
    $('resultCert').addEventListener('click', () => {
      window.location.hash = '#certificate';
      window.dispatchEvent(new CustomEvent('cert:show'));
    });

    // لو عاد المستخدم لجلسة لم تُسلَّم، استأنف
    const saved = loadState();
    if (saved && saved.remaining > 0) {
      state = saved;
      intro.hidden = true;
      arena.hidden = false;
      renderQ();
      startTimer();
    }
  }

  function start() {
    const name = $('studentName').value.trim();
    if (!name) {
      alert('يُرجى إدخال اسمك ليظهر على الشهادة عند النجاح.');
      $('studentName').focus();
      return;
    }
    try { localStorage.setItem('alkenes_student_name', name); } catch (_) {}
    state = freshState();
    saveState();
    $('quizIntro').hidden = true;
    $('quizArena').hidden = false;
    renderQ();
    startTimer();
  }

  /* ---------- المؤقّت ---------- */
  function startTimer() {
    stopTimer();
    timerHandle = setInterval(() => {
      state.remaining--;
      updateTimerUI();
      if (state.remaining <= 0) {
        stopTimer();
        submit(true, true); // انتهى الوقت
      }
      if (state.remaining % 5 === 0) saveState();
    }, 1000);
    updateTimerUI();
  }
  function stopTimer() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }
  function updTimerEl() {
    const m = Math.floor(state.remaining / 60);
    const s = state.remaining % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  function updateTimerUI() {
    const t = $('qTimer');
    if (!t) return;
    t.textContent = updTimerEl();
    t.parentElement.classList.toggle('warn', state.remaining <= 180 && state.remaining > 60);
    t.parentElement.classList.toggle('danger', state.remaining <= 60);
  }

  /* ---------- عرض السؤال ---------- */
  function renderQ() {
    const q = finalQuiz[state.idx];
    $('qNum').textContent = state.idx + 1;
    $('qTotal').textContent = finalQuiz.length;
    $('quizProgressFill').style.width = (((state.idx + 1) / finalQuiz.length) * 100) + '%';

    const body = $('quizBody');
    const tagText = ({
      mcq: 'اختيار من متعدد',
      tf: 'صح/خطأ',
      fill: 'إكمال معادلة',
      essay: 'سؤال مقالي'
    })[q.type] || '';

    let inner = `<span class="quiz-q-tag">${tagText} · ${q.points} نقاط</span>
                 <h3 class="quiz-q-title">${q.q}</h3>`;
    const ans = state.answers[q.id];

    if (q.type === 'mcq') {
      inner += '<div class="quiz-options" role="radiogroup">';
      q.options.forEach((opt, i) => {
        const sel = ans === i ? ' selected' : '';
        inner += `<button class="quiz-option${sel}" data-idx="${i}" type="button">${opt}</button>`;
      });
      inner += '</div>';
    } else if (q.type === 'tf') {
      inner += '<div class="quiz-options" role="radiogroup">';
      [['صح ✓', true], ['خطأ ✗', false]].forEach(([label, val]) => {
        const sel = ans === val ? ' selected' : '';
        inner += `<button class="quiz-option${sel}" data-tf="${val}" type="button">${label}</button>`;
      });
      inner += '</div>';
    } else if (q.type === 'fill') {
      const v = (ans !== undefined ? ans : '').toString();
      inner += `<input type="text" class="quiz-fill" placeholder="اكتب الناتج هنا..." value="${v.replace(/"/g, '&quot;')}" />`;
    } else if (q.type === 'essay') {
      const v = (ans !== undefined ? ans : '').toString();
      inner += `<textarea class="quiz-essay" placeholder="اكتب إجابتك المفصّلة هنا..." rows="6">${v.replace(/</g, '&lt;')}</textarea>`;
      if (q.rubric) {
        inner += '<div class="quiz-essay-rubric"><h5>📌 معايير التقييم</h5><ul>';
        q.rubric.forEach(r => inner += `<li>${r}</li>`);
        inner += '</ul></div>';
      }
    }
    body.innerHTML = inner;

    // اربط الأحداث
    if (q.type === 'mcq') {
      body.querySelectorAll('.quiz-option').forEach(b => {
        b.addEventListener('click', () => {
          const idx = parseInt(b.dataset.idx, 10);
          state.answers[q.id] = idx;
          body.querySelectorAll('.quiz-option').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
          saveState();
        });
      });
    } else if (q.type === 'tf') {
      body.querySelectorAll('.quiz-option').forEach(b => {
        b.addEventListener('click', () => {
          const v = b.dataset.tf === 'true';
          state.answers[q.id] = v;
          body.querySelectorAll('.quiz-option').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
          saveState();
        });
      });
    } else if (q.type === 'fill') {
      const inp = body.querySelector('.quiz-fill');
      inp.addEventListener('input', () => { state.answers[q.id] = inp.value; saveState(); });
    } else if (q.type === 'essay') {
      const ta = body.querySelector('.quiz-essay');
      ta.addEventListener('input', () => { state.answers[q.id] = ta.value; saveState(); });
    }

    // أزرار التنقل
    $('qPrev').disabled = state.idx === 0;
    const isLast = state.idx === finalQuiz.length - 1;
    $('qNext').hidden = isLast;
    $('qReview').hidden = !isLast;
    $('qSubmit').hidden = true;
  }

  function next() { if (state.idx < finalQuiz.length - 1) { state.idx++; saveState(); renderQ(); } }
  function prev() { if (state.idx > 0) { state.idx--; saveState(); renderQ(); } }

  /* ---------- مراجعة ---------- */
  function showReview() {
    $('quizArena').hidden = true;
    $('quizReview').hidden = false;
    const list = $('reviewList');
    list.innerHTML = '';
    finalQuiz.forEach((q, i) => {
      const ans = state.answers[q.id];
      const answered = ans !== undefined && ans !== '' && ans !== null;
      const div = document.createElement('div');
      div.className = 'review-item ' + (answered ? 'answered' : 'unanswered');
      div.innerHTML = `<span><strong>${i + 1}.</strong> ${q.q.slice(0, 60)}${q.q.length > 60 ? '…' : ''}</span>
                       <span>${answered ? '✅ مُجاب' : '⚠ غير مُجاب'}</span>`;
      div.addEventListener('click', () => {
        state.idx = i;
        $('quizReview').hidden = true;
        $('quizArena').hidden = false;
        renderQ();
      });
      list.appendChild(div);
    });
  }

  /* ---------- التصحيح: تطبيع الإجابات النصية ---------- */
  function gradeFill(answer, accepts) {
    if (typeof answer !== 'string') return false;
    const norm = answer
      .replace(/\s+/g, '')
      .replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4').replace(/₅/g, '5')
      .replace(/—/g, '-').replace(/–/g, '-')
      .toLowerCase();
    return accepts.some(a => {
      const aNorm = a
        .replace(/\s+/g, '')
        .replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4').replace(/₅/g, '5')
        .replace(/—/g, '-').replace(/–/g, '-')
        .toLowerCase();
      return norm === aNorm || norm.includes(aNorm);
    });
  }

  /* ---------- التصحيح المحلي للأسئلة المقالية (احتياطي) ---------- */
  function localEssayScore(qid, text, rubric) {
    if (!text || text.trim().length < 20) return { partial: 0, max: (rubric ? rubric.length : 5) };
    const lower = text.toLowerCase();
    const keywordsByQ = {
      'fq11': [
        ['π', 'باي', 'pi'],
        ['كربوكاتيون', 'كاتيون', 'carbocation'],
        ['ثانوي', 'استقرار', 'مستقر', 'secondary'],
        ['hbr', 'بروم', 'br'],
        ['ماركوفنيكوف', 'markovnikov']
      ],
      'fq12': [
        ['cnh2n', 'cₙh₂ₙ', 'الصيغة', 'صيغة'],
        ['sp²', 'sp2', 'sp³', 'sp3', 'تهجين'],
        ['نشط', 'تفاعل', 'إضافة', 'استبدال'],
        ['صحار', 'صلالة', 'مصفاة', 'بتروكيماويات', 'سلطنة'],
        ['إيثيلين', 'إيثين', 'بروبيلين', 'بروبين']
      ]
    };
    const groups = keywordsByQ[qid] || [];
    let s = 0;
    groups.forEach(g => { if (g.some(k => lower.includes(k.toLowerCase()))) s++; });
    return { partial: s, max: groups.length || (rubric ? rubric.length : 5) };
  }

  /* ---------- إرسال السؤال المقالي للذكاء الاصطناعي ---------- */
  async function aiGradeEssay(q, answer) {
    if (!window.AIClient) return null;
    const userMessage = `السؤال:\n${q.q}\n\nمعايير التقييم (الحد الأقصى ${q.points} نقاط):\n${(q.rubric || []).map((r, i) => `${i + 1}. ${r}`).join('\n')}\n\nإجابة الطالب:\n${answer || '(لا توجد إجابة)'}`;
    const context = { rubric: q.rubric || [], maxPoints: q.points, qid: q.id };
    const result = await window.AIClient.call('essayEvaluator', userMessage, context);
    if (!result.ok) return null;
    // الـ Backend قد يُعيد score مباشرة، أو text يحتوي JSON
    let score = result.score, max = result.max, feedback = result.feedback;
    if (typeof score !== 'number' && result.text) {
      try {
        const m = result.text.match(/\{[\s\S]*\}/);
        if (m) {
          const parsed = JSON.parse(m[0]);
          score = parsed.score;
          max = parsed.max;
          feedback = parsed.feedback;
        }
      } catch (_) {}
    }
    if (typeof score !== 'number') return null;
    if (typeof max !== 'number' || max <= 0) max = q.points;
    return { score, max, feedback };
  }

  /* ---------- التسليم والتقييم ---------- */
  async function submit(skipConfirm, timeout) {
    if (!timeout && !skipConfirm) {
      if (!confirm('هل أنت متأكد من تسليم الاختبار؟')) return;
    }
    stopTimer();

    // إعرض شاشة "جاري التقييم"
    showGradingSplash();

    let earned = 0;
    let totalPts = 0;
    let correctCount = 0;
    const breakdown = [];

    // نقيّم الأسئلة غير المقالية أولاً
    const essayPromises = [];
    finalQuiz.forEach(q => {
      totalPts += q.points;
      const ans = state.answers[q.id];
      let got = 0, isCorrect = false, userText = '', extraFeedback = '';

      if (q.type === 'mcq') {
        isCorrect = (ans === q.correct);
        got = isCorrect ? q.points : 0;
        userText = ans !== undefined ? q.options[ans] : '— لم يُجَب —';
      } else if (q.type === 'tf') {
        isCorrect = (ans === q.correct);
        got = isCorrect ? q.points : 0;
        userText = (ans === undefined) ? '— لم يُجَب —' : (ans ? 'صح' : 'خطأ');
      } else if (q.type === 'fill') {
        isCorrect = gradeFill(ans, q.accepts);
        got = isCorrect ? q.points : 0;
        userText = ans || '— لم يُجَب —';
      } else if (q.type === 'essay') {
        // نُرجِئ التقييم — نضع وعداً
        userText = (ans || '— لم يُجَب —').slice(0, 200) + (ans && ans.length > 200 ? '…' : '');
        const idx = breakdown.length;
        breakdown.push({
          qid: q.id, q: q.q, type: q.type,
          isCorrect: false, got: 0, max: q.points,
          userText, feedback: q.feedback,
          aiPending: true
        });
        essayPromises.push((async () => {
          const aiResult = await aiGradeEssay(q, ans || '');
          let scaled, isOk, fb;
          if (aiResult) {
            scaled = Math.round((aiResult.score / aiResult.max) * q.points);
            fb = aiResult.feedback || q.feedback;
          } else {
            const local = localEssayScore(q.id, ans || '', q.rubric);
            scaled = Math.round((local.partial / Math.max(1, local.max)) * q.points);
            fb = '🧠 (تقييم محلي): ' + (q.feedback || '');
          }
          isOk = scaled >= Math.ceil(q.points * 0.6);
          breakdown[idx].got = scaled;
          breakdown[idx].isCorrect = isOk;
          breakdown[idx].feedback = fb;
          breakdown[idx].aiPending = false;
          return { idx, scaled, isOk };
        })());
        return; // لا نضيف نقاط الآن — تُضاف لاحقاً
      }

      if (isCorrect) correctCount++;
      earned += got;
      breakdown.push({ qid: q.id, q: q.q, type: q.type, isCorrect, got, max: q.points, userText, feedback: q.feedback });
    });

    // انتظر تقييمات الذكاء الاصطناعي للأسئلة المقالية
    const essayResults = await Promise.all(essayPromises);
    essayResults.forEach(r => {
      earned += r.scaled;
      if (r.isOk) correctCount++;
    });

    const pct = Math.round((earned / totalPts) * 100);
    const passed = pct >= 80;

    // احفظ النتيجة + وقت المحاولة
    try {
      localStorage.setItem(QUIZ_LAST, String(Date.now()));
      localStorage.setItem(QUIZ_RESULT, JSON.stringify({
        earned, totalPts, pct, correctCount, passed, timestamp: Date.now()
      }));
      localStorage.setItem('alkenes_quiz_pct', String(pct));
    } catch (_) {}
    clearState();

    // إعلام app.js
    window.dispatchEvent(new CustomEvent('quiz:done', {
      detail: { earned, totalPts, pct, correctCount, passed }
    }));

    showResult(earned, totalPts, pct, correctCount, passed, breakdown, timeout);
  }

  function showGradingSplash() {
    $('quizArena').hidden = true;
    $('quizReview').hidden = true;
    $('quizResult').hidden = false;
    $('resultHeading').textContent = '🤖 جاري التقييم...';
    $('scorePercent').textContent = '...';
    $('scoreRing').style.setProperty('--pct', 0);
    $('scoreRaw').textContent = '— / —';
    $('scoreCorrect').textContent = '...';
    const verdict = $('scoreVerdict');
    verdict.textContent = 'يُقيّم المعلّم الذكي إجاباتك المقالية، يُرجى الانتظار قليلاً...';
    verdict.className = 'verdict';
    $('resultBreakdown').innerHTML = '<p class="hint">⏳ يستغرق التقييم بضع ثوانٍ بحسب سرعة الخادم.</p>';
    $('resultCert').hidden = true;
  }

  function showResult(earned, total, pct, correct, passed, breakdown, timeout) {
    $('quizArena').hidden = true;
    $('quizReview').hidden = true;
    $('quizResult').hidden = false;

    $('resultHeading').textContent = passed
      ? '🎉 مبارك! نجحت بامتياز'
      : (timeout ? '⏰ انتهى الوقت' : '💡 لم تجتز هذه المحاولة');
    $('scorePercent').textContent = pct + '%';
    $('scoreRing').style.setProperty('--pct', pct);
    $('scoreRaw').textContent = `${earned} / ${total}`;
    $('scoreCorrect').textContent = `${correct} من ${finalQuiz.length}`;

    const verdict = $('scoreVerdict');
    verdict.textContent = passed ? '✅ ناجح — استحققت شهادة الإتقان' : '❌ راسب — أعد المحاولة بعد 24 ساعة';
    verdict.className = 'verdict ' + (passed ? 'pass' : 'fail');

    const bd = $('resultBreakdown');
    bd.innerHTML = '<h4>📊 تفصيل النتائج</h4>';
    breakdown.forEach((b, i) => {
      const div = document.createElement('div');
      div.className = 'breakdown-item ' + (b.isCorrect ? '' : 'wrong');
      div.innerHTML = `
        <p class="breakdown-item__q">${i + 1}. ${b.q}</p>
        <p class="breakdown-item__a">إجابتك: ${b.userText}</p>
        <p class="breakdown-item__a">الدرجة: ${b.got} / ${b.max} · ${b.feedback || ''}</p>
      `;
      bd.appendChild(div);
    });

    // عرض زر الشهادة عند النجاح
    $('resultCert').hidden = !passed;
  }

  /* ---------- إعادة التعيين ---------- */
  function resetAll() {
    stopTimer();
    clearState();
    try {
      localStorage.removeItem(QUIZ_LAST);
      localStorage.removeItem(QUIZ_RESULT);
      localStorage.removeItem('alkenes_quiz_pct');
    } catch (_) {}
    if ($('quizIntro')) {
      $('quizIntro').hidden = false;
      $('quizArena').hidden = true;
      $('quizReview').hidden = true;
      $('quizResult').hidden = true;
      const startBtn = $('startQuizBtn');
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = 'ابدأ الاختبار 🚀';
      }
      const cd = $('quizCooldown');
      if (cd) { cd.hidden = true; cd.textContent = ''; }
    }
  }

  return { init, resetAll, getResult: () => JSON.parse(localStorage.getItem(QUIZ_RESULT) || 'null') };
})();

document.addEventListener('DOMContentLoaded', QuizEngine.init);
window.QuizEngine = QuizEngine;
