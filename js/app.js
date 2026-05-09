/* ============================================================
   التطبيق الرئيسي — التنسيق العام
   - التنقّل، شريط التقدّم، الوضع الداكن، حجم الخط
   - بطاقات بلوم القابلة للقلب
   - المختبر الافتراضي + تقييم الاستنتاج بالذكاء الاصطناعي
   - الألعاب التفاعلية الثلاث
   - عارض MolView
   - المساعد الذكي (يتصل بـ Backend عبر config/ai-config.json)
   - لوحة التقدّم + الشارات
   ============================================================ */

(function () {
  'use strict';

  /* ---------- مساعدات ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const byId = (id) => document.getElementById(id);
  const SECTIONS = ['hero', 'avatar', 'objectives', 'lesson1', 'lesson2', 'lesson3', 'lesson4', 'video', 'lab', 'games', 'ar', 'tutor', 'quiz', 'certificate'];

  /* ============================================================
     1. التنقّل + القائمة المتجاوبة + التمرير الناعم
     ============================================================ */
  function initNav() {
    const drawer = byId('sideDrawer');
    const toggle = byId('drawerToggle');
    const closeBtn = byId('drawerClose');
    const backdrop = byId('drawerBackdrop');

    function openDrawer() {
      drawer?.classList.add('is-open');
      drawer?.setAttribute('aria-hidden', 'false');
      backdrop?.classList.add('is-open');
      backdrop?.setAttribute('aria-hidden', 'false');
      toggle?.classList.add('is-open');
      toggle?.setAttribute('aria-expanded', 'true');
    }
    function closeDrawer() {
      drawer?.classList.remove('is-open');
      drawer?.setAttribute('aria-hidden', 'true');
      backdrop?.classList.remove('is-open');
      backdrop?.setAttribute('aria-hidden', 'true');
      toggle?.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    }

    toggle?.addEventListener('click', () => {
      const isOpen = drawer?.classList.contains('is-open');
      isOpen ? closeDrawer() : openDrawer();
    });
    closeBtn?.addEventListener('click', closeDrawer);
    backdrop?.addEventListener('click', closeDrawer);

    // إغلاق على Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer?.classList.contains('is-open')) closeDrawer();
    });

    // روابط القائمة الجانبية → تنتقل إلى الشريحة وتغلق القائمة
    drawer?.querySelectorAll('a[data-section]').forEach(a => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const id = a.dataset.section;
        if (window.SlidesModule) window.SlidesModule.goToId(id);
        closeDrawer();
      });
    });

    // أزرار "تابع للقسم التالي" داخل الشرائح
    $$('.next-btn[data-next]').forEach(b => {
      b.addEventListener('click', () => {
        const id = b.dataset.next;
        if (window.SlidesModule) window.SlidesModule.goToId(id);
      });
    });

    // زر "ابدأ الرحلة" في الـ Hero
    byId('startJourneyBtn')?.addEventListener('click', () => {
      if (window.SlidesModule) window.SlidesModule.goToId('avatar');
    });
  }

  /* ============================================================
     1.5 وحدة الشرائح (Slides Module)
     ============================================================ */
  const SlidesModule = (() => {
    let current = 0;
    let slides = [];

    function build() {
      const track = byId('slidesTrack');
      if (!track) return;
      slides = Array.from(track.querySelectorAll(':scope > .slide')).map(el => ({ id: el.id, el }));

      const totalEl = byId('slideTotal');
      if (totalEl) totalEl.textContent = slides.length;

      // ابنِ النقاط
      const dotsWrap = byId('slideDots');
      if (dotsWrap) {
        dotsWrap.innerHTML = '';
        slides.forEach((s, i) => {
          const b = document.createElement('button');
          b.className = 'slide-dot';
          b.type = 'button';
          b.dataset.idx = i;
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-label', `الشريحة ${i + 1}: ${s.id}`);
          b.title = `الشريحة ${i + 1}`;
          b.addEventListener('click', () => goTo(i));
          dotsWrap.appendChild(b);
        });
      }

      // أزرار السابق/التالي
      byId('prevSlideBtn')?.addEventListener('click', prev);
      byId('nextSlideBtn')?.addEventListener('click', next);

      // مفاتيح الأسهم (لـ RTL: → سابق ، ← تالي)
      document.addEventListener('keydown', onKey);

      // التزامن مع الـ Hash
      window.addEventListener('hashchange', syncFromHash);

      // أول شريحة
      const initial = parseHash() ?? 0;
      goTo(initial, { immediate: true, updateHash: false });

      // تحديث وسم الـ Hash من الـ هاش الأولي إن كان فارغاً
      if (!location.hash && slides[initial]) {
        history.replaceState(null, '', '#' + slides[initial].id);
      }
    }

    function parseHash() {
      const id = (location.hash || '').replace(/^#/, '');
      if (!id) return null;
      const idx = slides.findIndex(s => s.id === id);
      return idx >= 0 ? idx : null;
    }

    function syncFromHash() {
      const idx = parseHash();
      if (idx !== null && idx !== current) goTo(idx, { updateHash: false });
    }

    function goTo(n, opts = {}) {
      if (!slides.length) return;
      n = Math.max(0, Math.min(slides.length - 1, n));
      current = n;

      const track = byId('slidesTrack');
      if (track) {
        if (opts.immediate) {
          const oldTransition = track.style.transition;
          track.style.transition = 'none';
          track.style.transform = `translateX(-${n * 100}%)`;
          // إعادة فعل الانتقال بعد لحظة
          requestAnimationFrame(() => {
            requestAnimationFrame(() => { track.style.transition = oldTransition; });
          });
        } else {
          track.style.transform = `translateX(-${n * 100}%)`;
        }
      }

      // حالات نشاط
      slides.forEach((s, i) => s.el.classList.toggle('is-active', i === n));

      // النقاط + روابط القائمة الجانبية
      $$('.slide-dot').forEach((d, i) => d.classList.toggle('active', i === n));
      $$('.drawer__nav a[data-section]').forEach(a =>
        a.classList.toggle('active', a.dataset.section === slides[n].id)
      );

      // العداد
      const cur = byId('slideCurrent');
      if (cur) cur.textContent = n + 1;

      // الأزرار
      const prevBtn = byId('prevSlideBtn');
      const nextBtn = byId('nextSlideBtn');
      if (prevBtn) prevBtn.disabled = n === 0;
      if (nextBtn) nextBtn.disabled = n === slides.length - 1;

      // الـ Hash
      if (opts.updateHash !== false && slides[n].id) {
        history.replaceState(null, '', '#' + slides[n].id);
      }

      // أعلِم سجل الزيارات
      markVisited(slides[n].id);
      refreshDotVisited();

      // إعادة التمرير الداخلي للشريحة إلى الأعلى
      slides[n].el.scrollTop = 0;
    }

    function refreshDotVisited() {
      $$('.slide-dot').forEach((d, i) => {
        const id = slides[i]?.id;
        if (id) d.classList.toggle('visited', visited.has(id));
      });
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function goToId(id) {
      const idx = slides.findIndex(s => s.id === id);
      if (idx >= 0) goTo(idx);
    }

    function onKey(e) {
      // تجاهل الأسهم أثناء الكتابة في حقل
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.target.isContentEditable) return;
      // RTL: السهم الأيمن للسابق، الأيسر للتالي
      if (e.key === 'ArrowRight') { prev(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { next(); e.preventDefault(); }
      else if (e.key === 'Home') { goTo(0); e.preventDefault(); }
      else if (e.key === 'End') { goTo(slides.length - 1); e.preventDefault(); }
    }

    return { build, goTo, goToId, next, prev, current: () => current, total: () => slides.length, refresh: refreshDotVisited };
  })();
  window.SlidesModule = SlidesModule;

  /* ============================================================
     2. شريط التقدّم العام + التخزين
     ============================================================ */
  const VISITED_KEY = 'alkenes_visited_sections';
  const POINTS_KEY = 'alkenes_total_points';
  const visited = new Set(JSON.parse(localStorage.getItem(VISITED_KEY) || '[]'));

  function markVisited(id) {
    if (!SECTIONS.includes(id)) return;
    if (visited.has(id)) return;
    visited.add(id);
    try { localStorage.setItem(VISITED_KEY, JSON.stringify([...visited])); } catch (_) {}
    updateGlobalProgress();
    renderDashboard();
    if (window.SlidesModule) window.SlidesModule.refresh();
  }
  function updateGlobalProgress() {
    const pct = (visited.size / SECTIONS.length) * 100;
    const fill = byId('globalProgressFill');
    if (fill) fill.style.width = pct + '%';
  }

  function addPoints(n) {
    const cur = parseInt(localStorage.getItem(POINTS_KEY) || '0', 10) + n;
    try { localStorage.setItem(POINTS_KEY, String(cur)); } catch (_) {}
    const el = byId('totalPoints');
    if (el) el.textContent = cur;
  }

  /* ============================================================
     3. الوضع الداكن + حجم الخط
     ============================================================ */
  function initTheme() {
    const themeBtn = byId('themeBtn');
    const fontBtn = byId('fontSizeBtn');

    const savedTheme = localStorage.getItem('alkenes_theme') || 'light';
    document.body.dataset.theme = savedTheme;
    if (themeBtn) themeBtn.firstElementChild.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeBtn?.addEventListener('click', () => {
      const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      document.body.dataset.theme = next;
      themeBtn.firstElementChild.textContent = next === 'dark' ? '☀️' : '🌙';
      try { localStorage.setItem('alkenes_theme', next); } catch (_) {}
    });

    const sizes = ['small', 'medium', 'large'];
    const savedSize = localStorage.getItem('alkenes_font_size') || 'medium';
    document.body.dataset.fontSize = savedSize;

    fontBtn?.addEventListener('click', () => {
      const cur = document.body.dataset.fontSize || 'medium';
      const next = sizes[(sizes.indexOf(cur) + 1) % sizes.length];
      document.body.dataset.fontSize = next;
      try { localStorage.setItem('alkenes_font_size', next); } catch (_) {}
    });
  }

  /* ============================================================
     4. بطاقات بلوم — تفاعل اللمس
     ============================================================ */
  function initFlipCards() {
    $$('.flip-card').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.classList.toggle('flipped');
        }
      });
    });
  }

  /* ============================================================
     5. المختبر الافتراضي
     ============================================================ */
  const LAB_KEY = 'alkenes_lab_state';

  function initLab() {
    const tubes = { A: null, B: null }; // 'alkane' | 'alkene'
    const buttons = $$('.reagent-btn');
    const fb = byId('labFeedback');

    // استرجاع
    try {
      const saved = JSON.parse(localStorage.getItem(LAB_KEY) || '{}');
      Object.assign(tubes, saved.tubes || {});
      if (saved.answer) byId('labAnswer').value = saved.answer;
    } catch (_) {}

    function applyTube(id, type) {
      const el = byId('tube' + id);
      const wrap = el?.parentElement;
      if (!wrap) return;
      wrap.classList.remove('cleared', 'bubbling');
      if (type === 'alkene') {
        // اللون يختفي
        wrap.classList.add('cleared', 'bubbling');
      } else if (type === 'alkane') {
        // لا تغيّر — ظاهرة طبيعية
      }
    }

    function refreshTubes() {
      ['A', 'B'].forEach(id => applyTube(id, tubes[id]));
    }

    function evaluate() {
      const a = tubes.A, b = tubes.B;
      if (!a || !b) {
        fb.textContent = '💡 اختر متفاعلاً لكل من الأنبوبين A و B لمشاهدة الفرق.';
        fb.className = 'lab-feedback';
        return;
      }
      // افتح سؤال الاستنتاج بعد التجربة
      byId('labQuestion').hidden = false;

      if (a === 'alkene' && b === 'alkene') {
        fb.innerHTML = '🟢 الأنبوبان فقدا اللون البرتقالي — تفاعل إضافة عبر الرابطة المزدوجة في كليهما.';
        fb.className = 'lab-feedback correct';
      } else if (a === 'alkane' && b === 'alkane') {
        fb.innerHTML = '⚪ لم يتغير اللون في أي من الأنبوبين — لا توجد رابطة مزدوجة، فلا يحدث تفاعل إضافة.';
        fb.className = 'lab-feedback';
      } else {
        const tube = a === 'alkene' ? 'A' : 'B';
        fb.innerHTML = `✅ الأنبوب <strong>${tube}</strong> فقد اللون لأن الإيثين يحتوي على رابطة مزدوجة (C=C) قابلة للإضافة، بينما الإيثان مشبع لا يتفاعل مع البروم.`;
        fb.className = 'lab-feedback correct';
        markVisited('lab');

        // شارة "العالم الصغير"
        try { localStorage.setItem('alkenes_lab_done', '1'); } catch (_) {}
        window.dispatchEvent(new CustomEvent('badge:earned', { detail: 'scientist' }));
      }
    }

    function save() {
      try { localStorage.setItem(LAB_KEY, JSON.stringify({ tubes, answer: byId('labAnswer').value })); } catch (_) {}
    }

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tube;
        const reagent = btn.dataset.reagent;
        tubes[id] = reagent;
        // تحديث حالة الأزرار
        $$(`.reagent-btn[data-tube="${id}"]`).forEach(b => b.classList.toggle('active', b === btn));
        applyTube(id, reagent);
        save();
        evaluate();
      });
    });

    byId('submitLabAnswer')?.addEventListener('click', async () => {
      const btn = byId('submitLabAnswer');
      const txt = byId('labAnswer').value.trim();
      const f = byId('labAnswerFeedback');
      if (txt.length < 10) {
        f.textContent = '✏ اكتب استنتاجاً لا يقل عن جملة واحدة.';
        f.className = 'hint';
        return;
      }

      // أوقف الزر مؤقتاً وأعرض حالة التفكير
      const originalLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = '⏳ جاري التقييم بالذكاء الاصطناعي...';
      f.textContent = '🤖 يقوم المعلّم الذكي بقراءة استنتاجك...';
      f.className = 'hint';

      // جهّز السياق للـ Backend
      const tubeContext = {
        tubeA: tubes.A || 'لم يُختر',
        tubeB: tubes.B || 'لم يُختر',
        experiment: 'اختفاء لون ماء البروم — مقارنة الإيثان والإيثين'
      };

      const result = await aiCall('labEvaluator', txt, tubeContext);

      btn.disabled = false;
      btn.textContent = originalLabel;
      save();

      if (result.ok) {
        const score = (typeof result.score === 'number') ? result.score : 0;
        const feedback = result.feedback || result.text || 'تم تقييم استنتاجك.';
        const stars = '⭐'.repeat(Math.max(0, Math.min(5, score))) + '☆'.repeat(Math.max(0, 5 - score));
        f.innerHTML = `<strong>تقييم الذكاء الاصطناعي ${stars} (${score}/5)</strong><br>${feedback}`;
        f.className = score >= 3 ? 'lab-feedback correct' : 'lab-feedback';
        addPoints(score);
        markVisited('lab');
        return;
      }

      // Backend غير متاح — رجعة محلية مع تذكير علمي
      const cfg = AI_CONFIG;
      const allowFallback = !cfg || cfg.fallbackToLocal !== false;
      if (!allowFallback) {
        f.innerHTML = '⚠ تعذّر الاتصال بخدمة التقييم: ' + (result.error || 'خطأ غير معروف');
        f.className = 'lab-feedback error';
        return;
      }
      f.innerHTML = '✅ تم حفظ استنتاجك (تقييم محلي مبسّط).<br>📝 ملاحظة علمية: الإيثين يحتوي على رابطة مزدوجة (C=C) قابلة لتفاعل الإضافة، فيختفي اللون البرتقالي للبروم. أمّا الإيثان فمشبع، ولا تتفاعل روابطه الأحادية مع البروم في الظروف العادية.';
      f.className = 'hint';
      addPoints(3);
      markVisited('lab');
    });

    // استعادة الحالة المرئية
    refreshTubes();
    // إعادة تفعيل أزرار الحالة المختارة
    Object.entries(tubes).forEach(([id, r]) => {
      if (r) {
        const btn = document.querySelector(`.reagent-btn[data-tube="${id}"][data-reagent="${r}"]`);
        btn?.classList.add('active');
      }
    });
    if (tubes.A && tubes.B) evaluate();
  }

  /* ============================================================
     6. لعبة السحب والإفلات
     ============================================================ */
  const DD_PAIRS = [
    { id: 'dd1', reactant: 'CH₂=CH₂ + H₂ (Pt/Ni)',     product: 'CH₃—CH₃' },
    { id: 'dd2', reactant: 'CH₂=CH₂ + Br₂',              product: 'CH₂Br—CH₂Br' },
    { id: 'dd3', reactant: 'CH₃—CH=CH₂ + HBr',           product: 'CH₃—CHBr—CH₃' },
    { id: 'dd4', reactant: 'CH₂=CH₂ + H₂O (H₃PO₄)',      product: 'CH₃—CH₂OH' }
  ];
  const DD_KEY = 'alkenes_dd_best';

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function initDragDrop() {
    let timeLeft = 60, timerH = null, score = 0, matched = 0;
    const reactCol = byId('ddReactants');
    const prodCol = byId('ddProducts');
    const fb = byId('ddFeedback');
    if (!reactCol) return;

    function render() {
      timeLeft = 60; score = 0; matched = 0;
      stopTimer();
      reactCol.innerHTML = '<h4>المتفاعلات</h4>';
      prodCol.innerHTML = '<h4>النواتج</h4>';
      shuffle(DD_PAIRS).forEach(p => {
        const r = document.createElement('div');
        r.className = 'dd-item';
        r.draggable = true;
        r.dataset.id = p.id;
        r.textContent = p.reactant;
        r.addEventListener('dragstart', onDragStart);
        r.addEventListener('dragend', onDragEnd);
        reactCol.appendChild(r);
      });
      shuffle(DD_PAIRS).forEach(p => {
        const d = document.createElement('div');
        d.className = 'dd-item dropzone';
        d.dataset.match = p.id;
        d.textContent = p.product;
        d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); });
        d.addEventListener('dragleave', () => d.classList.remove('over'));
        d.addEventListener('drop', onDrop);
        prodCol.appendChild(d);
      });
      byId('ddTimer').textContent = timeLeft;
      byId('ddScore').textContent = score;
      fb.textContent = '';
      fb.className = 'game-feedback';
      startTimer();
    }

    function startTimer() {
      stopTimer();
      timerH = setInterval(() => {
        timeLeft--;
        byId('ddTimer').textContent = timeLeft;
        if (timeLeft <= 0) {
          stopTimer();
          fb.textContent = '⏰ انتهى الوقت — أعد المحاولة!';
          fb.className = 'game-feedback wrong';
        }
      }, 1000);
    }
    function stopTimer() { if (timerH) { clearInterval(timerH); timerH = null; } }

    let dragId = null;
    function onDragStart(e) {
      dragId = e.target.dataset.id;
      e.target.classList.add('dragging');
      try { e.dataTransfer.setData('text/plain', dragId); } catch (_) {}
      e.dataTransfer.effectAllowed = 'move';
    }
    function onDragEnd(e) { e.target.classList.remove('dragging'); }

    function onDrop(e) {
      e.preventDefault();
      const dz = e.currentTarget;
      dz.classList.remove('over');
      const id = dragId || (e.dataTransfer && e.dataTransfer.getData('text/plain'));
      const expected = dz.dataset.match;
      const sourceEl = reactCol.querySelector(`.dd-item[data-id="${id}"]`);
      if (!sourceEl) return;

      if (id === expected) {
        score += 10;
        matched++;
        byId('ddScore').textContent = score;
        sourceEl.classList.add('matched');
        sourceEl.draggable = false;
        dz.classList.add('matched');
        dz.removeEventListener('drop', onDrop);
        fb.textContent = '✅ مطابقة صحيحة!';
        fb.className = 'game-feedback correct';

        if (matched === DD_PAIRS.length) {
          stopTimer();
          const elapsed = 60 - timeLeft;
          const verdict = elapsed <= 30 ? '⚡ أنجزت اللعبة في ' + elapsed + ' ثانية — Lightning Round!' : '🎉 أكملت جميع المطابقات!';
          fb.textContent = verdict;
          addPoints(score);
          try { localStorage.setItem(DD_KEY, String(elapsed)); } catch (_) {}
          if (elapsed <= 30) {
            const b = byId('badgeLightning');
            if (b) {
              b.classList.remove('badge--locked');
              b.classList.add('badge--earned');
            }
            try { localStorage.setItem('alkenes_badge_lightning', '1'); } catch (_) {}
            window.dispatchEvent(new CustomEvent('badge:earned', { detail: 'lightning' }));
          }
          markVisited('games');
        }
      } else {
        fb.textContent = '❌ ليست مطابقة صحيحة — جرّب ناتجاً آخر.';
        fb.className = 'game-feedback wrong';
      }
      dragId = null;
    }

    byId('ddRestart')?.addEventListener('click', render);
    render();
  }

  /* ============================================================
     7. لعبة الذاكرة
     ============================================================ */
  const MEM_PAIRS = [
    { formula: 'C₂H₄', name: 'إيثين' },
    { formula: 'C₃H₆', name: 'بروبين' },
    { formula: 'C₄H₈', name: 'بيوتين' },
    { formula: 'C₅H₁₀', name: 'بنتين' },
    { formula: 'C₆H₁₂', name: 'هكسين' },
    { formula: 'C₂H₂', name: 'إيثاين' }
  ];

  function initMemory() {
    const grid = byId('memoryGrid');
    if (!grid) return;
    let flipped = [], matches = 0, moves = 0, lock = false;

    function render() {
      grid.innerHTML = '';
      matches = 0; moves = 0; flipped = []; lock = false;
      byId('memMatches').textContent = '0';
      byId('memMoves').textContent = '0';
      byId('memFeedback').textContent = '';

      const cards = [];
      MEM_PAIRS.forEach((p, i) => {
        cards.push({ key: i, type: 'formula', text: p.formula });
        cards.push({ key: i, type: 'name', text: p.name });
      });
      shuffle(cards).forEach((c) => {
        const card = document.createElement('div');
        card.className = 'mem-card';
        card.dataset.key = c.key;
        card.dataset.type = c.type;
        card.innerHTML = `
          <div class="mem-card__inner">
            <div class="mem-card__front">?</div>
            <div class="mem-card__back">${c.text}</div>
          </div>`;
        card.addEventListener('click', () => onClick(card));
        grid.appendChild(card);
      });
    }

    function onClick(card) {
      if (lock) return;
      if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
      card.classList.add('flipped');
      flipped.push(card);
      if (flipped.length === 2) {
        moves++;
        byId('memMoves').textContent = moves;
        const [a, b] = flipped;
        if (a.dataset.key === b.dataset.key && a.dataset.type !== b.dataset.type) {
          a.classList.add('matched');
          b.classList.add('matched');
          matches++;
          byId('memMatches').textContent = matches;
          flipped = [];
          if (matches === MEM_PAIRS.length) {
            byId('memFeedback').textContent = `🎉 أكملت ${matches} مطابقات في ${moves} محاولة!`;
            byId('memFeedback').className = 'game-feedback correct';
            addPoints(20);
            markVisited('games');
          }
        } else {
          lock = true;
          setTimeout(() => {
            a.classList.remove('flipped');
            b.classList.remove('flipped');
            flipped = [];
            lock = false;
          }, 900);
        }
      }
    }

    byId('memRestart')?.addEventListener('click', render);
    render();
  }

  /* ============================================================
     8. تحدّي ماركوفنيكوف
     ============================================================ */
  const MARKOV_QS = [
    {
      q: 'CH₃—CH=CH₂ + HCl →',
      options: ['CH₃—CHCl—CH₃', 'CH₃—CH₂—CH₂Cl', 'CH₃Cl—CH=CH₂', 'لا تفاعل'],
      correct: 0,
      hint: 'الكلور يلتصق بالكربون الأقل هيدروجيناً.'
    },
    {
      q: '(CH₃)₂C=CH₂ + HBr →',
      options: ['(CH₃)₂CBr—CH₃', '(CH₃)₂CH—CH₂Br', 'CH₃CH=CHBr', 'CH₃CH₂CH₂CH₂Br'],
      correct: 0,
      hint: 'الكربوكاتيون الثلاثي أكثر استقراراً.'
    },
    {
      q: 'CH₃—CH=CH—CH₃ + HBr →',
      options: ['CH₃—CHBr—CH₂—CH₃', 'CH₃—CH₂—CHBr—CH₃', 'كلاهما متساوٍ', 'لا تفاعل'],
      correct: 2,
      hint: 'الألكين متماثل التهجين، لذا الناتجان متساويان.'
    },
    {
      q: 'CH₂=CH—CH₂—CH₃ + HCl →',
      options: ['CH₃—CHCl—CH₂—CH₃', 'CH₂Cl—CH₂—CH₂—CH₃', 'كلاهما بنسبة متساوية', 'CH₃—CH₂—CHCl—CH₃'],
      correct: 0,
      hint: 'الكلور إلى C2 ليكوّن كربوكاتيون ثانوي.'
    },
    {
      q: '(CH₃)₂C=CHCH₃ + HBr →',
      options: ['(CH₃)₂CBr—CH₂—CH₃', '(CH₃)₂CH—CHBr—CH₃', '(CH₃)₂C=CHCH₂Br', 'لا تفاعل'],
      correct: 0,
      hint: 'الكربوكاتيون الثلاثي على C2 أكثر استقراراً من الثانوي.'
    }
  ];

  function initMarkov() {
    const stage = byId('markovStage');
    if (!stage) return;
    let idx = 0, correct = 0, attempts = 0;

    function stars() {
      // ⭐ بناءً على الدقة والسرعة
      const acc = attempts ? correct / attempts : 0;
      if (correct === MARKOV_QS.length && acc === 1) return '⭐⭐⭐';
      if (acc >= 0.7) return '⭐⭐☆';
      if (acc >= 0.4) return '⭐☆☆';
      return '☆☆☆';
    }

    function render() {
      const q = MARKOV_QS[idx];
      byId('mkIndex').textContent = (idx + 1);
      byId('mkStars').textContent = stars();
      byId('mkFeedback').textContent = '';
      byId('mkFeedback').className = 'game-feedback';
      stage.innerHTML = `
        <p class="hint">السؤال ${idx + 1} من ${MARKOV_QS.length} — حدّد الناتج الرئيسي وفق ماركوفنيكوف:</p>
        <div class="markov-eq">${q.q}</div>
        <div class="markov-options">
          ${q.options.map((o, i) => `<button class="markov-option" data-i="${i}" type="button">${o}</button>`).join('')}
        </div>
      `;
      stage.querySelectorAll('.markov-option').forEach(b => {
        b.addEventListener('click', () => evaluate(b, q));
      });
    }

    function evaluate(btn, q) {
      attempts++;
      const i = parseInt(btn.dataset.i, 10);
      stage.querySelectorAll('.markov-option').forEach(b => b.disabled = true);
      if (i === q.correct) {
        btn.classList.add('correct');
        correct++;
        byId('mkFeedback').textContent = '✅ ' + (q.hint || 'إجابة صحيحة!');
        byId('mkFeedback').className = 'game-feedback correct';
        addPoints(5);
      } else {
        btn.classList.add('wrong');
        const goodBtn = stage.querySelector(`.markov-option[data-i="${q.correct}"]`);
        if (goodBtn) goodBtn.classList.add('correct');
        byId('mkFeedback').textContent = '❌ ' + (q.hint || 'راجع قاعدة ماركوفنيكوف.');
        byId('mkFeedback').className = 'game-feedback wrong';
      }
      byId('mkStars').textContent = stars();
      setTimeout(() => {
        idx++;
        if (idx >= MARKOV_QS.length) {
          stage.innerHTML = `<h3>🎉 أكملت التحدّي!</h3>
            <p>أحرزت ${correct} من ${MARKOV_QS.length} (${stars()}).</p>
            <button class="primary-btn" id="mkAgain">إعادة التحدّي</button>`;
          byId('mkAgain').addEventListener('click', start);
          markVisited('games');
        } else {
          render();
        }
      }, 1500);
    }

    function start() {
      idx = 0; correct = 0; attempts = 0;
      render();
    }

    byId('mkRestart')?.addEventListener('click', start);
    start();
  }

  /* ============================================================
     9. التبويبات في قسم الأنشطة
     ============================================================ */
  function initGameTabs() {
    const tabs = $$('.games-tabs .tab-btn');
    const panels = ['game-dragdrop', 'game-memory', 'game-markovnikov'];
    tabs.forEach(t => {
      t.addEventListener('click', () => {
        tabs.forEach(x => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
        t.classList.add('active'); t.setAttribute('aria-selected', 'true');
        const target = 'game-' + t.dataset.tab;
        panels.forEach(p => {
          const el = byId(p);
          if (el) el.hidden = (p !== target);
        });
      });
    });
  }

  /* ============================================================
     10. تبويبات MolView في قسم الواقع المعزز
     ============================================================ */
  function initMolView() {
    const tabs = $$('.mol-tab');
    const frame = byId('molviewFrame');
    tabs.forEach(t => {
      t.addEventListener('click', () => {
        tabs.forEach(x => x.classList.remove('active'));
        t.classList.add('active');
        const sm = encodeURIComponent(t.dataset.smiles);
        if (frame) frame.src = `https://embed.molview.org/v1/?mode=balls&smiles=${sm}&bg=white`;
        markVisited('ar');
      });
    });
  }

  /* ============================================================
     11. عميل الذكاء الاصطناعي (يتصل بـ Backend)
     ============================================================ */
  const AI_CONFIG_PATH = 'config/ai-config.json';
  let AI_CONFIG = null;
  let aiConfigPromise = null;

  function loadAIConfig() {
    if (aiConfigPromise) return aiConfigPromise;
    aiConfigPromise = fetch(AI_CONFIG_PATH, { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(cfg => { AI_CONFIG = cfg; return cfg; })
      .catch(() => { AI_CONFIG = null; return null; });
    return aiConfigPromise;
  }

  /**
   * استدعاء Backend الذكاء الاصطناعي
   * @param {string} mode - tutor | labEvaluator | essayEvaluator
   * @param {string} userMessage - رسالة المستخدم/المحتوى المراد تقييمه
   * @param {object} context - بيانات إضافية يمررها الـ Frontend (مثل rubric)
   * @returns {Promise<{ok:boolean, text:string, score?:number, feedback?:string, error?:string}>}
   */
  async function aiCall(mode, userMessage, context = {}) {
    const cfg = AI_CONFIG || await loadAIConfig();
    if (!cfg || !cfg.enabled) {
      return { ok: false, text: '', error: 'ai_disabled' };
    }
    const modeCfg = (cfg.modes && cfg.modes[mode]) || {};
    const payload = {
      mode,
      system: modeCfg.system || '',
      messages: [{ role: 'user', content: userMessage }],
      maxTokens: modeCfg.maxTokens,
      temperature: modeCfg.temperature,
      context
    };

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), cfg.timeoutMs || 30000);

    try {
      const res = await fetch(cfg.endpoint, {
        method: cfg.method || 'POST',
        headers: cfg.headers || { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, text: '', error: data.error || `HTTP ${res.status}` };
      }
      return {
        ok: true,
        text: data.text || '',
        score: typeof data.score === 'number' ? data.score : undefined,
        max: typeof data.max === 'number' ? data.max : undefined,
        feedback: data.feedback || ''
      };
    } catch (e) {
      clearTimeout(timer);
      return { ok: false, text: '', error: e.name === 'AbortError' ? 'timeout' : e.message };
    }
  }

  // إتاحته للوحدات الأخرى
  window.AIClient = { call: aiCall, loadConfig: loadAIConfig, getConfig: () => AI_CONFIG };

  /* ============================================================
     12. واجهة المساعد الذكي (الدردشة)
     ============================================================ */
  function initTutor() {
    const fab = byId('chatFab');
    const panel = byId('chatPanel');
    const closeBtn = byId('chatClose');
    const form = byId('chatForm');
    const input = byId('chatInput');
    const log = byId('chatLog');

    if (!fab || !panel) return;

    function open() {
      panel.setAttribute('aria-hidden', 'false');
      fab.setAttribute('aria-expanded', 'true');
      input.focus();
      markVisited('tutor');
      if (!log.dataset.greeted) {
        appendBot('مرحباً! 👋 أنا معلّمك الافتراضي للكيمياء. اسألني أي سؤال عن الألكينات وسأرشدك بأسلوب يساعدك على الاكتشاف بنفسك.');
        log.dataset.greeted = '1';
      }
    }
    function close() {
      panel.setAttribute('aria-hidden', 'true');
      fab.setAttribute('aria-expanded', 'false');
    }

    fab.addEventListener('click', () => {
      const isOpen = panel.getAttribute('aria-hidden') === 'false';
      isOpen ? close() : open();
    });
    closeBtn?.addEventListener('click', close);

    function appendUser(text) {
      const div = document.createElement('div');
      div.className = 'chat-msg user';
      div.textContent = text;
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
    }
    function appendBot(text, cls = '') {
      const div = document.createElement('div');
      div.className = 'chat-msg bot ' + cls;
      div.textContent = text;
      log.appendChild(div);
      log.scrollTop = log.scrollHeight;
      return div;
    }

    async function ask(question) {
      const typing = appendBot('… يفكّر المعلّم', 'typing');
      const result = await aiCall('tutor', question);
      typing.remove();

      if (result.ok && result.text) {
        appendBot(result.text);
        return;
      }

      // Backend غير مفعّل أو غير متاح → إجابات محلية مبسّطة
      const cfg = AI_CONFIG;
      const allowFallback = !cfg || cfg.fallbackToLocal !== false;
      if (!allowFallback) {
        appendBot('⚠ تعذّر الاتصال بالخادم: ' + (result.error || 'خطأ غير معروف'), 'error');
        return;
      }
      offlineFallback(question);
    }

    function offlineFallback(question) {
      const q = (question || '').toLowerCase();
      const offlineDB = [
        { keys: ['ماركوفنيكوف', 'markovnikov'], a: 'قاعدة ماركوفنيكوف ببساطة: عند إضافة HX إلى ألكين غير متماثل، ترتبط ذرة H بالكربون الذي يحمل عدداً أكبر من الهيدروجين، وترتبط X بالكربون الأقل هيدروجيناً. السبب؟ تكوّن الكربوكاتيون الأكثر استقراراً.' },
        { keys: ['إضافة', 'استبدال', 'فرق'], a: 'الإضافة: الرابطة المزدوجة تنفتح ويُضاف ذرّتان جديدتان (نموذجي للألكينات). الاستبدال: ذرة تحلّ محل ذرة أخرى دون تغيير في تشبّع المركّب (نموذجي للألكانات).' },
        { keys: ['هدرجة', 'بلاتين', 'نيكل'], a: 'مثال صناعي على هدرجة الألكينات: تحويل الزيوت النباتية السائلة إلى سمن نباتي صلب باستخدام H₂ مع حفّاز Ni أو Pt عند 150°C. هذا تطبيق واسع في صناعات الأغذية في سلطنة عُمان وغيرها.' },
        { keys: ['اختبر', 'وجود', 'الرابطة', 'مزدوجة'], a: 'الاختبار المعملي الكلاسيكي: أضف الألكين إلى ماء البروم البرتقالي فيختفي اللون فوراً. أو إلى محلول KMnO₄ البنفسجي البارد فيختفي اللون مع تكوّن ثنائي ألكوهول.' },
        { keys: ['تهجين', 'sp2', 'sp²'], a: 'في الإيثين: كل ذرة كربون مهجّنة sp²، بثلاثة مدارات مهجّنة في مستوٍ واحد بزاوية 120°، ومدار p غير المهجَّن عمودي على المستوي يكوّن رابطة π.' },
        { keys: ['صيغة', 'عامة'], a: 'الصيغة العامة للألكينات: CₙH₂ₙ. مثال: للبروبين n=3 فالصيغة C₃H₆.' }
      ];
      const match = offlineDB.find(d => d.keys.some(k => q.includes(k)));
      if (match) appendBot('🧠 (إجابة محلية مبسّطة): ' + match.a);
      else appendBot('🧠 (إجابة محلية): راجع قسم أهداف التعلم وقاعدة ماركوفنيكوف، ثم أعد السؤال بصياغة أوضح.');
    }

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      appendUser(q);
      input.value = '';
      ask(q);
    });

    // أسئلة سريعة جاهزة
    $$('.prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const q = chip.dataset.prompt;
        open();
        appendUser(q);
        ask(q);
      });
    });
  }

  /* ============================================================
     12. لوحة التقدّم + الشارات
     ============================================================ */
  function renderDashboard() {
    // الأقسام
    const ringGrid = byId('sectionRings');
    if (ringGrid) {
      ringGrid.innerHTML = '';
      const labels = {
        hero: 'الرئيسية', avatar: 'المعلّم', objectives: 'الأهداف',
        lesson1: 'الحصة 1', lesson2: 'الحصة 2', lesson3: 'الحصة 3', lesson4: 'الحصة 4',
        video: 'الفيديو', lab: 'المختبر', games: 'الأنشطة',
        ar: 'الواقع المعزز', tutor: 'المساعد', quiz: 'التقييم', certificate: 'الشهادة'
      };
      SECTIONS.forEach(id => {
        const cell = document.createElement('div');
        cell.className = 'ring-cell';
        const done = visited.has(id) ? 100 : 0;
        cell.innerHTML = `
          <div class="section-ring" style="--p:${done}">
            <span>${done}%</span>
          </div>
          <span class="ring-cell__name">${labels[id] || id}</span>`;
        ringGrid.appendChild(cell);
      });
    }
    // النقاط
    const pts = parseInt(localStorage.getItem(POINTS_KEY) || '0', 10);
    const ptsEl = byId('totalPoints');
    if (ptsEl) ptsEl.textContent = pts;

    // الشارات
    const earnedFlags = {
      expert: localStorage.getItem('alkenes_cert_downloaded') === '1',
      lightning: localStorage.getItem('alkenes_badge_lightning') === '1',
      logical: localStorage.getItem('alkenes_badge_logical') === '1',
      scientist: localStorage.getItem('alkenes_lab_done') === '1'
    };
    Object.entries(earnedFlags).forEach(([k, on]) => {
      const els = $$(`[data-badge="${k}"]`);
      els.forEach(el => {
        if (on) { el.classList.remove('badge--locked'); el.classList.add('badge--earned'); }
        else { el.classList.add('badge--locked'); el.classList.remove('badge--earned'); }
      });
    });

    // شارة "خبير الألكينات" (بعد إنهاء كل الأقسام)
    if (visited.size === SECTIONS.length) {
      const ex = document.querySelector('[data-badge="expert"]');
      if (ex) { ex.classList.remove('badge--locked'); ex.classList.add('badge--earned'); }
    }
  }

  window.addEventListener('badge:earned', (e) => {
    const k = e.detail;
    const els = $$(`[data-badge="${k}"], #badge${k.charAt(0).toUpperCase() + k.slice(1)}`);
    els.forEach(el => { el.classList.remove('badge--locked'); el.classList.add('badge--earned'); });
    renderDashboard();
  });

  window.addEventListener('quiz:done', () => {
    markVisited('quiz');
    if (window.CertificateModule) window.CertificateModule.refresh();
    renderDashboard();
  });

  window.addEventListener('section:complete', (e) => {
    if (e.detail && e.detail.id === 'video' && e.detail.partial >= 1) {
      markVisited('video');
    }
  });

  /* ============================================================
     13. زر إعادة تعيين كل التقدّم
     ============================================================ */
  function initReset() {
    byId('resetProgressBtn')?.addEventListener('click', () => {
      if (!confirm('سيُحذف كل تقدّمك (الأقسام، الفيديو، الاختبار، الشهادة). هل تريد المتابعة؟')) return;
      const keys = [
        'alkenes_visited_sections', 'alkenes_total_points', 'alkenes_lab_state',
        'alkenes_video_progress', 'alkenes_quiz_state', 'alkenes_quiz_last_attempt',
        'alkenes_quiz_result', 'alkenes_quiz_pct',
        'alkenes_badge_logical', 'alkenes_badge_lightning',
        'alkenes_lab_done', 'alkenes_cert_downloaded',
        'alkenes_dd_best', 'alkenes_student_name'
      ];
      keys.forEach(k => { try { localStorage.removeItem(k); } catch (_) {} });
      // لا تمسح التفضيلات (الوضع الداكن، حجم الخط)
      location.reload();
    });
  }

  /* ============================================================
     14. الإقلاع
     ============================================================ */
  /* ============================================================
     15. مودال دليل الاستخدام
     ============================================================ */
  function initGuide() {
    const modal = byId('guideModal');
    const openBtn = byId('guideBtn');
    const closeBtn = byId('guideClose');
    const startBtn = byId('guideStart');
    if (!modal) return;

    const FIRST_KEY = 'alkenes_guide_seen';

    function open() {
      modal.setAttribute('aria-hidden', 'false');
      try { closeBtn?.focus(); } catch (_) {}
    }
    function close() {
      modal.setAttribute('aria-hidden', 'true');
      try { localStorage.setItem(FIRST_KEY, '1'); } catch (_) {}
    }

    openBtn?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    startBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') close();
    });

    // أعرضه تلقائياً عند أوّل زيارة
    if (!localStorage.getItem(FIRST_KEY)) {
      setTimeout(open, 800);
    }
  }

  /* ============================================================
     16. الإقلاع
     ============================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    // ابدأ تحميل إعدادات الذكاء الاصطناعي مبكراً (غير مُحجِب)
    loadAIConfig();

    initNav();
    SlidesModule.build();      // بناء الشرائح بعد initNav (لأن initNav يربط روابط التنقل بـ goToId)
    initTheme();
    initFlipCards();
    initLab();
    initGameTabs();
    initDragDrop();
    initMemory();
    initMarkov();
    initMolView();
    initTutor();
    initGuide();
    initReset();
    updateGlobalProgress();
    renderDashboard();

    // تفعيل أيقونات Lucide إن توفرت
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (_) {}
    }
  });

})();
