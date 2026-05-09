/* ============================================================
   تفاعلات الحصص الأربع التعليمية
   - تبويبات الحصة + التبويبات الفرعية
   - أسئلة MCQ والإكمال + التغذية الراجعة
   - جدول المقارنة التدريجي
   - بطاقات Flash Review (prev/next)
   - خطوات الآلية الإلكتروفيلية
   - مصنّف الكاتيونات (Drag & Drop)
   - إنهاء الحصة + الشارات
   ============================================================ */

(function () {
  'use strict';

  const LESSON_KEY = 'alkenes_lessons_state';
  const LESSON_BADGES = {
    1: { id: 'lesson1', icon: '⚗️', name: 'خبير التحضير' },
    2: { id: 'lesson2', icon: '🔗', name: 'سيد الإضافة' },
    3: { id: 'lesson3', icon: '⚡', name: 'خبير الآليات' },
    4: { id: 'lesson4', icon: '🔬', name: 'المحلّل الكيميائي' }
  };

  function $(s, ctx = document) { return ctx.querySelector(s); }
  function $$(s, ctx = document) { return Array.from(ctx.querySelectorAll(s)); }

  /* ---------- تخزين تقدّم الحصص ---------- */
  function loadState() {
    try { return JSON.parse(localStorage.getItem(LESSON_KEY) || '{}'); }
    catch (_) { return {}; }
  }
  function saveState(state) {
    try { localStorage.setItem(LESSON_KEY, JSON.stringify(state)); }
    catch (_) {}
  }

  /* ============================================================
     1) تبويبات الحصص الرئيسية
     ============================================================ */
  function initLessonTabs() {
    $$('.section--lesson').forEach(section => {
      const tabs = $$('.ltab', section);
      const panels = $$('.lpanel', section);
      tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
          tabs.forEach((t, i) => {
            t.classList.toggle('active', i === idx);
            t.setAttribute('aria-selected', i === idx ? 'true' : 'false');
          });
          panels.forEach((p, i) => { p.hidden = i !== idx; });
        });
      });
    });
  }

  /* ============================================================
     2) التبويبات الفرعية (sub-tabs)
     ============================================================ */
  function initSubTabs() {
    $$('.sub-tabs').forEach(group => {
      const tabs = $$('.stab', group);
      const container = group.parentElement;
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.target;
          tabs.forEach(t => {
            t.classList.toggle('active', t === tab);
            t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
          });
          $$('.spanel', container).forEach(p => {
            p.hidden = p.id !== target;
          });
        });
      });
    });
  }

  /* ============================================================
     3) أسئلة MCQ
     ============================================================ */
  function initMCQs() {
    $$('.mcq-block').forEach(block => {
      const buttons = $$('.option-btn', block);
      const feedback = $('.mcq-feedback', block);
      buttons.forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.disabled) return;
          const isCorrect = btn.hasAttribute('data-correct');
          buttons.forEach(b => {
            b.disabled = true;
            if (b.hasAttribute('data-correct')) b.classList.add('correct');
          });
          if (!isCorrect) btn.classList.add('wrong');
          if (feedback) {
            const msg = isCorrect
              ? feedback.dataset.fbCorrect || '✅ إجابة صحيحة'
              : feedback.dataset.fbWrong || '❌ إجابة خاطئة';
            feedback.textContent = msg;
            feedback.classList.add('show');
            feedback.classList.toggle('correct', isCorrect);
            feedback.classList.toggle('wrong', !isCorrect);
          }
        });
      });
    });
  }

  /* ============================================================
     4) أسئلة الإكمال (Fill in the Blank)
     ============================================================ */
  function initFills() {
    $$('.fill-block').forEach(block => {
      const input = $('.practice-input', block);
      const checkBtn = $('.check-fill', block);
      const feedback = $('.mcq-feedback', block);
      if (!input || !checkBtn) return;

      checkBtn.addEventListener('click', () => {
        const accepts = (input.dataset.accept || '')
          .split(',')
          .map(s => normalize(s.trim()))
          .filter(Boolean);
        const answer = normalize(input.value.trim());
        const isCorrect = accepts.some(a => answer === a || answer.includes(a));

        input.classList.toggle('correct', isCorrect);
        input.classList.toggle('wrong', !isCorrect);
        if (feedback) {
          feedback.textContent = isCorrect ? '✅ إجابة صحيحة' : '❌ راجع المعادلة (مثال: CH₂=CH₂ + NaCl + H₂O)';
          feedback.classList.add('show');
          feedback.classList.toggle('correct', isCorrect);
          feedback.classList.toggle('wrong', !isCorrect);
        }
      });
    });
  }

  function normalize(s) {
    return (s || '')
      .replace(/\s+/g, '')
      .replace(/₂/g, '2').replace(/₃/g, '3').replace(/₄/g, '4').replace(/₅/g, '5').replace(/₆/g, '6')
      .replace(/—/g, '-').replace(/–/g, '-')
      .toLowerCase();
  }

  /* ============================================================
     5) جدول المقارنة التدريجي (صفّ بصفّ)
     ============================================================ */
  function initCompareTables() {
    $$('.cmp-table[data-cmp]').forEach(table => {
      const rows = $$('.cmp-row', table);
      const counter = $('[data-cmp-current]', table);
      const total = rows.length;
      let idx = 0;

      const totalLabel = $('.cmp-counter', table);
      if (totalLabel) {
        const currentSpan = totalLabel.querySelector('[data-cmp-current]');
        // total appears as static "/ N" — set it once
        const txt = totalLabel.textContent.replace(/\d+\s*\/\s*\d+/, `${idx + 1} / ${total}`);
        // we'll let the counter work simply
      }

      function show(i) {
        idx = Math.max(0, Math.min(total - 1, i));
        rows.forEach((r, j) => {
          r.classList.toggle('is-active', j === idx);
          r.classList.toggle('is-hidden', j > idx);
        });
        if (counter) counter.textContent = idx + 1;
        const totalEl = table.querySelector('.cmp-counter');
        if (totalEl) {
          // Replace text content like "1 / 6"
          totalEl.innerHTML = `<span data-cmp-current>${idx + 1}</span> / ${total}`;
        }
      }

      const prev = $('[data-cmp-prev]', table);
      const next = $('[data-cmp-next]', table);
      prev?.addEventListener('click', () => show(idx - 1));
      next?.addEventListener('click', () => show(idx + 1));
      show(0);
    });
  }

  /* ============================================================
     6) Flash Review Cards
     ============================================================ */
  function initFlashCards() {
    $$('[data-flash]').forEach(group => {
      const cards = $$('.flash-card', group);
      const counter = $('[data-flash-current]', group);
      const totalEl = $('.flash-counter', group);
      let idx = 0;
      const total = cards.length;

      function show(i) {
        idx = (i + total) % total;
        cards.forEach((c, j) => c.classList.toggle('active', j === idx));
        if (counter) counter.textContent = idx + 1;
        if (totalEl) totalEl.innerHTML = `<span data-flash-current>${idx + 1}</span> / ${total}`;
      }

      $('[data-flash-prev]', group)?.addEventListener('click', () => show(idx - 1));
      $('[data-flash-next]', group)?.addEventListener('click', () => show(idx + 1));
      show(0);
    });
  }

  /* ============================================================
     7) خطوات الآلية الإلكتروفيلية
     ============================================================ */
  function initMechSteppers() {
    $$('.mech-stepper').forEach(stepper => {
      const steps = $$('.mech-step', stepper);
      const counter = $('[data-mech-current]', stepper);
      const totalEl = $('.mech-counter', stepper);
      let idx = 0;
      const total = steps.length;

      function show(i) {
        idx = Math.max(0, Math.min(total - 1, i));
        steps.forEach((s, j) => {
          s.hidden = j !== idx;
          s.classList.toggle('active', j === idx);
        });
        if (counter) counter.textContent = idx + 1;
        if (totalEl) totalEl.innerHTML = `<span data-mech-current>${idx + 1}</span> / ${total}`;
      }

      $('[data-mech-prev]', stepper)?.addEventListener('click', () => show(idx - 1));
      $('[data-mech-next]', stepper)?.addEventListener('click', () => show(idx + 1));
      show(0);
    });
  }

  /* ============================================================
     8) مصنّف الكاتيونات (Drag & Drop)
     ============================================================ */
  function initCationClassifier() {
    const widget = $('.cation-classify[data-classify]');
    if (!widget) return;

    const items = $$('.ci', widget);
    const bins = $$('.bin', widget);
    const fb = $('[data-classify-fb]', widget);
    let placed = 0;
    const totalItems = items.length;

    items.forEach(item => {
      item.addEventListener('dragstart', e => {
        if (item.classList.contains('placed')) { e.preventDefault(); return; }
        item.classList.add('dragging');
        try { e.dataTransfer.setData('text/plain', item.dataset.cat); } catch (_) {}
      });
      item.addEventListener('dragend', () => item.classList.remove('dragging'));
    });

    bins.forEach(bin => {
      bin.addEventListener('dragover', e => { e.preventDefault(); bin.classList.add('over'); });
      bin.addEventListener('dragleave', () => bin.classList.remove('over'));
      bin.addEventListener('drop', e => {
        e.preventDefault();
        bin.classList.remove('over');
        const dragged = $('.ci.dragging', widget);
        if (!dragged) return;
        const expected = dragged.dataset.cat;
        const target = bin.dataset.bin;
        if (expected === target) {
          dragged.classList.add('placed');
          dragged.draggable = false;
          dragged.style.background = 'rgba(42, 157, 143, 0.18)';
          dragged.style.borderColor = 'var(--success-color)';
          bin.appendChild(dragged);
          placed++;
          if (fb) {
            fb.textContent = `✅ صحيح (${placed} / ${totalItems})`;
            fb.classList.add('show', 'correct');
            fb.classList.remove('wrong');
          }
          if (placed === totalItems && fb) {
            fb.textContent = '🎉 ممتاز! صنّفت جميع الكاتيونات بنجاح.';
          }
        } else {
          if (fb) {
            fb.textContent = '❌ هذا التصنيف خاطئ — جرّب صندوقاً آخر.';
            fb.classList.add('show', 'wrong');
            fb.classList.remove('correct');
          }
        }
      });
    });
  }

  /* ============================================================
     9) إنهاء الحصة + الشارات
     ============================================================ */
  function initLessonComplete() {
    $$('[data-lesson-complete]').forEach(btn => {
      btn.addEventListener('click', () => {
        const num = btn.dataset.lessonComplete;
        const state = loadState();
        state[num] = { completed: true, at: Date.now() };
        saveState(state);

        const wrap = btn.closest('.lesson-finish');
        if (wrap) {
          wrap.classList.add('is-done');
          btn.textContent = '✓ تمّ الإنهاء';
          btn.disabled = true;
        }

        const badge = LESSON_BADGES[num];
        if (badge) {
          showBadgeNotification(`${badge.icon} ${badge.name}`);
          window.dispatchEvent(new CustomEvent('badge:earned', { detail: badge.id }));
        }
      });
    });

    // إعادة تطبيق الحالة المحفوظة
    const state = loadState();
    Object.keys(state).forEach(n => {
      if (state[n]?.completed) {
        const btn = document.querySelector(`[data-lesson-complete="${n}"]`);
        if (btn) {
          btn.textContent = '✓ تمّ الإنهاء';
          btn.disabled = true;
          btn.closest('.lesson-finish')?.classList.add('is-done');
        }
      }
    });
  }

  function showBadgeNotification(text) {
    const note = document.createElement('div');
    note.className = 'badge-notification';
    note.style.cssText = `
      position: fixed; bottom: 30px; inset-inline-start: 30px;
      background: linear-gradient(135deg, #ffd700, #f4a261);
      color: #fff; padding: 14px 22px;
      border-radius: 16px; font-weight: 800;
      box-shadow: 0 12px 30px rgba(244, 162, 97, 0.5);
      z-index: 999; animation: fadeIn 360ms ease;
    `;
    note.textContent = '🏅 شارة جديدة: ' + text;
    document.body.appendChild(note);
    setTimeout(() => {
      note.style.transition = 'opacity 500ms ease, transform 500ms ease';
      note.style.opacity = '0';
      note.style.transform = 'translateY(-20px)';
      setTimeout(() => note.remove(), 500);
    }, 3500);
  }

  /* ============================================================
     10) قلب البطاقات (Flip Cards)
     ============================================================ */
  function initFlipCards() {
    $$('.lesson-flip').forEach(card => {
      card.addEventListener('click', () => card.classList.toggle('flipped'));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.classList.toggle('flipped');
        }
      });
    });
  }

  /* ============================================================
     11) إقلاع الموديول
     ============================================================ */
  document.addEventListener('DOMContentLoaded', () => {
    initLessonTabs();
    initSubTabs();
    initMCQs();
    initFills();
    initCompareTables();
    initFlashCards();
    initMechSteppers();
    initCationClassifier();
    initLessonComplete();
    initFlipCards();
  });

})();
