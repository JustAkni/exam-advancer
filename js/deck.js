/* =====================================================================
   js/deck.js — режим «Колоды» (карточки как в Anki). Подключается на quiz.html.

   Использует ТЕ ЖЕ файлы дисциплин, что и обычный тест (из компилятора/редактора):
   лицевая сторона — вопрос (+ картинка и подсказка, если есть), оборот — ТОЛЬКО
   правильный(е) ответ(ы). После ответа вы оцениваете себя: Снова / Трудно / Хорошо /
   Легко — и карточка возвращается позже или раньше (упрощённый алгоритм SM-2).

   Прогресс хранится в localStorage (ключ 'deck.v1') по id дисциплины и id вопроса:
     { <disciplineId>: { <questionId>: { i: интервал в днях, e: лёгкость, r: повторов подряд, d: когда повторить } } }
   [РИСК] id вопроса по умолчанию — хэш текста: если исправить формулировку, карточка
   станет «новой». Вопросы, созданные в редакторе, имеют постоянный id.

   Публичное API: Quiz.deck.showSetup(root, discipline, modeSwitchElement, goTestMode)
   ===================================================================== */
(function () {
  'use strict';
  Quiz.need('config', 'u', 'store');
  var cfg = Quiz.config, T = cfg.T, D = T.deck;
  var el = Quiz.u.el, clear = Quiz.u.clear, add = Quiz.u.add, shuffle = Quiz.u.shuffle;
  var KEY = 'deck.v1', DAY = 86400000, LEARNED_DAYS = 21;
  var pref = { which: 'due', size: 0 };   // выбор на экране настройки (сохраняется между попытками)

  /* ---------- хранилище прогресса ---------- */
  function loadAll() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveAll(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { /* переполнено/приватный режим */ } }

  /* ---------- расписание повторений ---------- */
  /* r: 0 — снова, 1 — трудно, 2 — хорошо, 3 — легко. Возвращает интервал в днях (0 = сразу же). */
  function nextInterval(rec, r) {
    if (r === 0) return 0;
    var i = rec ? rec.i : 0, e = rec ? rec.e : 2.5, reps = rec ? rec.r : 0;
    if (!reps) return r === 1 ? 1 : r === 2 ? 2 : 4;
    var base = Math.max(i, 1);
    if (r === 1) return Math.max(1, Math.round(base * 1.2));
    if (r === 2) return Math.max(base + 1, Math.round(base * e));
    return Math.max(base + 2, Math.round(base * e * 1.3));
  }
  function nextEase(rec, r) {
    var e = rec ? rec.e : 2.5;
    return Math.max(1.3, e + (r === 0 ? -0.2 : r === 1 ? -0.15 : r === 3 ? 0.15 : 0));
  }
  function label(days) {
    if (!days) return D.minLess;
    if (days < 30) return days + ' ' + D.dayWord;
    if (days < 365) return Math.round(days / 30) + ' ' + D.monthWord;
    return (Math.round(days / 36.5) / 10) + ' ' + D.yearWord;
  }

  function stats(d) {
    var all = loadAll()[d.id] || {}, now = Date.now(), n = { fresh: 0, due: 0, done: 0 };
    d.questions.forEach(function (q) {
      var r = all[q.id];
      if (!r) n.fresh++;
      else { if (r.d <= now) n.due++; if (r.i >= LEARNED_DAYS) n.done++; }
    });
    return n;
  }
  function pool(d, which) {
    var all = loadAll()[d.id] || {}, now = Date.now();
    return d.questions.filter(function (q) { return which === 'all' || !all[q.id] || all[q.id].d <= now; });
  }

  /* =====================================================================
     экран настройки колоды
     ===================================================================== */
  function showSetup(root, d, modeSwitch) {
    var st = stats(d), sizeBtns = [], startArea = el('div', { class: 'setup-start' }), custom, whichBtns = [];

    function currentPool() { return pool(d, pref.which); }
    function refresh() {
      var p = currentPool();
      if (!pref.size || pref.size > p.length) pref.size = p.length;
      sizeBtns.forEach(function (b) { b.classList.toggle('active', Number(b.dataset.n) === pref.size && !custom.value); });
      whichBtns.forEach(function (b) { b.classList.toggle('active', b.dataset.w === pref.which); });
      drawSizes(); drawStart();
    }
    var sizesBox = el('div', { class: 'setup-row' });
    function drawSizes() {
      var p = currentPool().length;
      clear(sizesBox);
      sizeBtns = [10, 20, 50].filter(function (n) { return n < p; }).concat([p]).filter(function (n) { return n > 0; }).map(function (n) {
        return el('button', { class: 'setup-size-btn' + (n === pref.size && !custom.value ? ' active' : ''), type: 'button', dataset: { n: n },
          text: n === p ? '📋 ' + T.allQuestions + ' (' + n + ')' : n + ' ' + T.questionsWord,
          onclick: function () { pref.size = n; custom.value = ''; refresh(); } });
      });
      add(sizesBox, sizeBtns);
    }
    function drawStart() {
      var p = currentPool();
      clear(startArea);
      if (!p.length) { startArea.appendChild(el('p', { class: 'muted', text: D.nothing })); return; }
      startArea.appendChild(el('button', { class: 'btn btn-primary btn-big', type: 'button', text: D.start,
        onclick: function () { run(root, d, shuffle(currentPool()).slice(0, pref.size || p.length)); } }));
    }
    custom = el('input', { type: 'number', min: 1, placeholder: T.customCount, oninput: function () {
      var v = parseInt(custom.value, 10), p = currentPool().length;
      if (v >= 1) { pref.size = Math.min(p, v); refresh(); }
    } });

    ['due', 'all'].forEach(function (w) {
      whichBtns.push(el('button', { class: 'setup-size-btn', type: 'button', dataset: { w: w },
        text: (w === 'due' ? D.whichDue : D.whichAll) + ' (' + pool(d, w).length + ')',
        onclick: function () { pref.which = w; pref.size = 0; custom.value = ''; refresh(); } }));
    });

    clear(root).appendChild(el('div', { class: 'question-block fade-in' },
      modeSwitch,
      el('h3', { class: 'setup-title', text: D.title }),
      el('p', { class: 'hint', text: D.intro }),
      el('div', { class: 'stat-line' },
        el('span', { class: 'badge badge-blue', text: D.statNew + ': ' + st.fresh }),
        el('span', { class: 'badge badge-orange', text: D.statDue + ': ' + st.due }),
        el('span', { class: 'badge', text: D.statDone + ': ' + st.done })),
      el('p', { class: 'setup-label', text: D.which }),
      el('div', { class: 'setup-row' }, whichBtns),
      el('p', { class: 'setup-label', style: 'margin-top:18px', text: D.count }),
      sizesBox,
      el('div', { class: 'setup-row setup-custom', style: 'margin-top:12px' }, custom),
      startArea,
      el('div', { class: 'toolbar', style: 'margin:20px 0 0' },
        el('button', { class: 'btn btn-ghost btn-small', type: 'button', text: D.reset, onclick: function () {
          if (!confirm(D.resetConfirm)) return;
          var a = loadAll(); delete a[d.id]; saveAll(a); pref.size = 0; showSetup(root, d, modeSwitch);
        } }))));
    drawSizes(); refresh();
  }

  /* =====================================================================
     повторение карточек
     ===================================================================== */
  function run(root, d, cards) {
    var queue = cards.slice(), total = queue.length, shown = false, hintOn = false;
    var reviewed = 0, againCount = 0;
    if (!total) return;

    function rate(r) {
      var q = queue[0], all = loadAll(), byD = all[d.id] || (all[d.id] = {}), rec = byD[q.id] || null;
      var interval = nextInterval(rec, r), ease = nextEase(rec, r);
      byD[q.id] = r === 0 ? { i: 0, e: ease, r: 0, d: Date.now() }
                          : { i: interval, e: ease, r: (rec ? rec.r : 0) + 1, d: Date.now() + interval * DAY };
      saveAll(all);
      queue.shift(); reviewed++;
      if (r === 0) { againCount++; queue.splice(Math.min(3, queue.length), 0, q); }   // «Снова» — через 3 карточки
      shown = false; hintOn = false;
      draw(true);
    }

    function draw(flip) {
      if (!queue.length) { finish(); return; }
      var q = queue[0], all = loadAll(), rec = (all[d.id] || {})[q.id] || null;
      var right = q.answers.filter(function (a) { return a.correct; });
      var pct = Math.round((total - queue.length) / total * 100);

      var face = el('div', { class: 'flashcard' + (flip ? ' flip' : '') + (shown ? ' is-back' : '') },
        el('div', { class: 'fc-label', text: shown ? D.back : D.front }),
        el('div', { class: 'question-text', text: q.question }),
        q.image ? el('img', { class: 'question-image', src: q.image, alt: T.imageAlt, onclick: function () { Quiz.u.lightbox(q.image); } }) : null,
        !shown && q.hint ? el('button', { class: 'btn btn-ghost btn-small', type: 'button', text: hintOn ? T.hintHide : T.hintShow,
          onclick: function () { hintOn = !hintOn; draw(false); } }) : null,
        !shown && q.hint && hintOn ? el('div', { class: 'hint-box', text: q.hint }) : null,
        shown ? el('div', { class: 'fc-divider' }) : null,
        shown && right.length > 1 ? el('div', { class: 'question-hint', text: D.multiLabel + right.length }) : null,
        shown ? el('div', { class: 'answers' }, right.map(function (a) { return el('div', { class: 'answer correct deck-answer', text: a.text }); })) : null,
        shown && q.explanation ? el('div', { class: 'explanation', text: q.explanation }) : null,
        shown && q.hint ? el('div', { class: 'hint-box', text: '💡 ' + q.hint }) : null,
        !shown ? el('div', { class: 'confirm-row' }, el('button', { class: 'btn btn-primary btn-big', type: 'button', text: D.show,
          onclick: function () { shown = true; draw(true); } })) : null,
        shown ? el('div', { class: 'rate-row' }, [[0, D.again, 'again'], [1, D.hard, 'hard'], [2, D.good, 'good'], [3, D.easy, 'easy']].map(function (b) {
          return el('button', { class: 'rate-btn rate-' + b[2], type: 'button', onclick: function () { rate(b[0]); } },
            el('span', { class: 'rate-int', text: label(nextInterval(rec, b[0])) }), el('span', { text: b[1] }));
        })) : null);

      clear(root).appendChild(el('div', { class: 'question-block deck-wrap' },
        el('div', { class: 'deck-top' },
          el('span', { class: 'muted', text: D.left + queue.length }),
          el('a', { class: 'btn btn-ghost btn-small', href: cfg.HOME_PAGE, text: D.toMenu })),
        el('div', { class: 'deck-progress' }, el('i', { style: 'width:' + pct + '%' })),
        face,
        el('p', { class: 'hint', style: 'margin:14px 0 0;text-align:center', text: D.keys })));
    }

    function finish() {
      document.removeEventListener('keydown', onKey);
      var st = stats(d);
      clear(root).appendChild(el('div', { class: 'results-container fade-in' },
        el('div', { class: 'results-emoji', text: '🎉' }),
        el('h2', { class: 'results-title', text: D.doneTitle }),
        el('div', { class: 'stat-item total' }, el('span', { text: D.doneReviewed }), el('span', { class: 'stat-value', text: String(reviewed) })),
        el('div', { class: 'stat-item skipped' }, el('span', { text: D.doneAgain }), el('span', { class: 'stat-value', text: String(againCount) })),
        el('div', { class: 'stat-item correct' }, el('span', { text: D.statDone }), el('span', { class: 'stat-value', text: st.done + ' / ' + d.questions.length })),
        el('p', { class: 'hint', style: 'text-align:center', text: D.doneHint }),
        el('div', { class: 'results-actions' },
          el('button', { class: 'btn btn-success', type: 'button', text: D.again2, onclick: function () { Quiz.deck.reopen(); } }),
          el('a', { class: 'btn home-btn', href: cfg.HOME_PAGE, text: D.toMenu }))));
    }

    function onKey(e) {
      if (!document.body.contains(root) || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!queue.length) return;
      if (!shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); shown = true; draw(true); }
      else if (shown && e.key >= '1' && e.key <= '4') rate(Number(e.key) - 1);
      else if (!shown && (e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') && queue[0].hint) { hintOn = !hintOn; draw(false); }
    }
    document.addEventListener('keydown', onKey);
    draw(true);
  }

  Quiz.deck = { showSetup: function (root, d, sw) { Quiz.deck.reopen = function () { showSetup(root, d, sw); }; showSetup(root, d, sw); }, reopen: function () {} };
})();
