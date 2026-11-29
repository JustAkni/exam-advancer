/* =====================================================================
   js/home.js — главная страница (index.html): меню в стиле K-On! PSP.

   Фон — images/classroom1.png. Внизу (или сверху / сбоку — на выбор) стоит
   наклонная деревянная доска-пробка, на ней приколоты записки: по одной на
   каждую дисциплину + «Компилятор тестов» + «Редактор» + «Вид меню».

   Положение и вид панели меняются в общем окне ⚙ (js/settings.js, вкладка «Меню»):
   сторона (снизу / сверху / слева / справа / в центре), направление, окна или список,
   наклон и размер. Справа наклон зеркальный; слева и справа кнопки только вертикально.
   Home.js только применяет эти настройки (событие 'quiz:settings').

   Список дисциплин строится АВТОМАТИЧЕСКИ из Quiz.store.all(): добавить
   дисциплину можно через compiler.html или положив файл в data/ (см. README).
   Записки дисциплин, сохранённых в браузере, можно удалить крестиком ✕.
   ===================================================================== */
(function () {
  'use strict';
  Quiz.need('config', 'u', 'store', 'theme');
  var cfg = Quiz.config, T = cfg.T, el = Quiz.u.el, clear = Quiz.u.clear, add = Quiz.u.add;
  var app = document.getElementById('app');
  if (!app) { console.error('home.js: не найден #app в index.html'); return; }

  /* ---------- положение панели (из Quiz.settings) ---------- */
  var dock = null;
  function applyView() {
    var v = Quiz.settings ? Quiz.settings.dock() : { side: 'bottom', flow: 'row', angle: 16, size: 100, items: 'notes' };
    app.dataset.side = v.side;
    if (!dock) return;
    dock.dataset.side = v.side; dock.dataset.flow = v.flow; dock.dataset.items = v.items;
    /* справа наклон зеркальный, чтобы панель «заваливалась» внутрь экрана */
    dock.style.setProperty('--angle-n', String((v.side === 'right' ? 1 : -1) * v.angle));
    dock.style.setProperty('--dock-scale', String(v.size / 100));
  }
  document.addEventListener('quiz:settings', applyView);

  /* 1 вопрос, 2 вопроса, 5 вопросов */
  function plural(n) {
    var m10 = n % 10, m100 = n % 100;
    return n + ' ' + (m10 === 1 && m100 !== 11 ? 'вопрос' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'вопроса' : 'вопросов');
  }

  /* ---------- записки ---------- */
  var ROT = [-2.2, 1.6, -1, 2.4, -1.8, 1.1, -2.6, 0.8];
  var TINT = ['', 't2', 't3', 't4'];

  function noteFor(d, i) {
    var link = el('a', { class: 'note-link', href: 'quiz.html?' + cfg.URL_PARAM + '=' + encodeURIComponent(d.id) },
      el('span', { class: 'note-title', text: d.title }),
      el('span', { class: 'note-sub', text: plural(d.questions.length) }));
    var del = d.origin === 'file' ? null : el('button', {
      class: 'note-del', type: 'button', title: 'Удалить', 'aria-label': 'Удалить', text: '✕',
      onclick: function (e) {
        e.preventDefault(); e.stopPropagation();
        if (confirm(T.deleteConfirm + '\n«' + d.title + '»')) { Quiz.store.removeLocal(d.id); render(); }
      }
    });
    return el('div', { class: 'note ' + TINT[i % TINT.length], style: '--r:' + ROT[i % ROT.length] + 'deg;--i:' + i }, link, del);
  }

  function render() {
    var list = Quiz.store.all(), warns = Quiz.store.warnings();
    var notes = list.map(noteFor);
    var n = list.length;

    if (!n) notes.push(el('div', { class: 'note t4', style: '--r:1.2deg;--i:0;cursor:default' },
      el('span', { class: 'note-title', text: T.noDisciplines }),
      el('span', { class: 'note-sub', text: '→' })));

    notes.push(el('a', { class: 'note t3', style: '--r:-1.4deg;--i:' + (n + 1), href: 'compiler.html' },
      el('span', { class: 'note-ico', text: '🧩' }),
      el('span', { class: 'note-title', text: T.compilerNote }),
      el('span', { class: 'note-sub', text: T.compilerSub })));
    notes.push(el('a', { class: 'note t4', style: '--r:1.1deg;--i:' + (n + 2), href: 'admin.html' },
      el('span', { class: 'note-ico', text: '✏️' }),
      el('span', { class: 'note-title', text: T.editorNote }),
      el('span', { class: 'note-sub', text: T.editorSub })));

    var oldDock = dock;
    dock = el('nav', { class: 'dock', 'aria-label': T.chooseSub },
      el('div', { class: 'board-frame' }, el('div', { class: 'cork' }, notes)));
    applyView();
    /* колесо мыши листает ряд записок вбок */
    var cork = dock.querySelector('.cork');
    cork.addEventListener('wheel', function (e) {
      if (dock.dataset.flow === 'row' && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { cork.scrollLeft += e.deltaY; e.preventDefault(); }
    }, { passive: false });

    clear(app).append(
      el('header', { class: 'game-title' }, el('h1', { text: T.chooseSection }), el('p', { text: T.chooseSub })),
      warns.length ? el('div', { class: 'game-notice' }, T.dataWarning, el('ul', null, warns.map(function (w) { return el('li', { text: w }); }))) : document.createComment(''),
      dock);
    if (oldDock) { /* повторная отрисовка (после удаления) — без повторной анимации входа */
      dock.querySelector('.board-frame').style.animation = 'none';
      Array.prototype.forEach.call(dock.querySelectorAll('.note'), function (nn) { nn.style.animation = 'none'; });
    }
  }

  Quiz.store.load().then(render);
})();
