/* =====================================================================
   js/settings.js — общие настройки сайта (окно по кнопке ⚙ в шапке).
   Две вкладки:
   • «Меню»      — положение и вид панели на главной: сторона (снизу / сверху / слева /
                   справа / в центре), направление кнопок, окна или список, наклон, размер;
   • «Украшения» — новогодний стиль по отдельности: леденцы, гирлянда, снежки на рамках,
                   снегопад, а также анимация перехода (торты 🍰 / печенье 🍪 / чай 🍵).
   Украшения работают в обоих дизайнах.

   Хранение (localStorage): 'fx.v1' — украшения, Quiz.config.KEYS.dock — меню.
   При любом изменении посылается событие document 'quiz:settings' (его слушает home.js).
   Классы x-candy / x-lights / x-snow на <html> включают CSS-украшения; те же классы
   ставит маленький скрипт в <head> каждой страницы ДО отрисовки (без мигания).

   Правила меню:
   • слева и справа кнопки идут только вертикально (горизонтально не получится);
   • справа наклон зеркальный (чтобы панель не выглядела «заваленной» наружу) — это делает home.js.
   ===================================================================== */
(function () {
  'use strict';
  Quiz.need('config', 'u');
  var cfg = Quiz.config, el = Quiz.u.el, clear = Quiz.u.clear, add = Quiz.u.add;
  var FX_KEY = 'fx.v1', DOCK_KEY = cfg.KEYS.dock;

  var FX_DEF = { candy: true, lights: true, snow: true, fall: true, transit: true };
  var DOCK_DEF = { side: 'bottom', flow: 'row', angle: 16, size: 100, items: 'notes' };
  var SIDES = [['bottom', 'Снизу'], ['top', 'Сверху'], ['left', 'Слева'], ['right', 'Справа'], ['center', 'В центре']];
  var ANGLES = [[0, 'Ровно'], [10, '10°'], [16, '16°'], [20, '20°']];

  function readJson(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function writeJson(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }

  var fx = (function () {
    var p = readJson(FX_KEY) || {}, o = {};
    Object.keys(FX_DEF).forEach(function (k) { o[k] = p[k] === false ? false : FX_DEF[k]; });
    return o;
  })();
  var dock = (function () {
    var p = readJson(DOCK_KEY) || {}, o = Object.assign({}, DOCK_DEF);
    if (SIDES.some(function (s) { return s[0] === p.side; })) o.side = p.side;
    if (p.flow === 'row' || p.flow === 'column') o.flow = p.flow;
    if (ANGLES.some(function (a) { return a[0] === p.angle; })) o.angle = p.angle;
    if (p.items === 'list' || p.items === 'notes') o.items = p.items;
    if (typeof p.size === 'number' && p.size >= 60 && p.size <= 130) o.size = Math.round(p.size);
    return o;
  })();

  function emit() { document.dispatchEvent(new CustomEvent('quiz:settings')); }
  function applyFx() {
    var c = document.documentElement.classList;
    c.toggle('x-candy', fx.candy); c.toggle('x-lights', fx.lights); c.toggle('x-snow', fx.snow);
    if (Quiz.fx) Quiz.fx.setSnow(fx.fall);
  }
  function setFx(k, v) { fx[k] = !!v; writeJson(FX_KEY, fx); applyFx(); emit(); }
  function setDock(patch) { Object.assign(dock, patch); writeJson(DOCK_KEY, dock); emit(); }

  /* Эффективное направление: слева/справа — только вертикально. */
  function effectiveDock() {
    var d = Object.assign({}, dock);
    if (d.side === 'left' || d.side === 'right') d.flow = 'column';
    return d;
  }

  /* ---------- окно настроек ---------- */
  var tab = 'menu';
  function open(startTab) {
    if (startTab) tab = startTab;
    var old = document.getElementById('settingsSheet'); if (old) old.remove();
    var back = el('div', { class: 'sheet-back', id: 'settingsSheet', onclick: function (e) { if (e.target === back) close(); } });
    function close() { back.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);

    function chips(items, current, onPick) {
      return el('div', { class: 'chips' }, items.map(function (it) {
        return el('button', { type: 'button', class: 'chip' + (it[0] === current ? ' on' : ''), text: it[1],
          onclick: function () { onPick(it[0]); draw(); } });
      }));
    }
    function group(title, body, note) {
      return el('div', { class: 'group' }, el('b', { text: title }), body, note ? el('p', { class: 'hint', text: note }) : null);
    }

    function menuTab() {
      var sideLock = dock.side === 'left' || dock.side === 'right';
      var sizeVal = el('span', { class: 'range-val', text: dock.size + '%' });
      var range = el('input', { type: 'range', min: 60, max: 130, step: 5, value: dock.size,
        oninput: function () { sizeVal.textContent = range.value + '%'; Object.assign(dock, { size: parseInt(range.value, 10) }); emit(); },
        onchange: function () { setDock({ size: parseInt(range.value, 10) }); } });
      return el('div', null,
        document.documentElement.getAttribute('data-design') === 'classic'
          ? el('p', { class: 'notice', text: 'В старом дизайне меню — обычный список. Эти параметры применятся, когда вы вернётесь к новому дизайну (кнопка 🪵 в шапке).' }) : null,
        group('Где расположить', chips(SIDES, dock.side, function (v) { setDock({ side: v }); })),
        sideLock
          ? group('Направление кнопок', el('p', { class: 'muted', text: 'Слева и справа кнопки идут только вертикально.' }))
          : group('Направление кнопок', chips([['row', 'Горизонтально'], ['column', 'Вертикально']], dock.flow, function (v) { setDock({ flow: v }); })),
        group('Вид кнопок', chips([['notes', '📌 Окнами'], ['list', '☰ Списком']], dock.items, function (v) { setDock({ items: v }); })),
        group('Наклон', chips(ANGLES, dock.angle, function (v) { setDock({ angle: v }); }), 'Справа наклон автоматически зеркальный.'),
        group('Размер окна', el('div', { class: 'range-row' }, range, sizeVal)),
        el('div', { class: 'toolbar', style: 'margin:6px 0 0' },
          el('button', { class: 'btn btn-ghost btn-small', type: 'button', text: 'Сбросить меню',
            onclick: function () { Object.assign(dock, DOCK_DEF); writeJson(DOCK_KEY, dock); emit(); draw(); } })));
    }

    function decorTab() {
      var rows = [
        ['candy', '🍭 Леденцы', 'красно-белые рамки'],
        ['lights', '💡 Гирлянда', 'мигающие огоньки вокруг рамок и шапки'],
        ['snow', '⛄ Снежки', 'сугробы и снежки на рамках'],
        ['fall', '❄️ Снегопад', 'падающий снег на экране'],
        ['transit', '🍰 Анимация перехода', 'торты, печенье и чай при смене страницы']
      ];
      return el('div', null,
        el('div', { class: 'fx-list' }, rows.map(function (r) {
          var cb = el('input', { type: 'checkbox', onchange: function () { setFx(r[0], cb.checked); } });
          cb.checked = fx[r[0]];
          return el('label', { class: 'setup-check' }, cb, el('span', null, r[1], el('small', { text: r[2] })));
        })),
        el('div', { class: 'toolbar', style: 'margin:0' },
          el('button', { class: 'btn btn-small', type: 'button', text: 'Включить всё', onclick: function () { Object.keys(FX_DEF).forEach(function (k) { fx[k] = true; }); writeJson(FX_KEY, fx); applyFx(); emit(); draw(); } }),
          el('button', { class: 'btn btn-ghost btn-small', type: 'button', text: 'Выключить всё', onclick: function () { Object.keys(FX_DEF).forEach(function (k) { fx[k] = false; }); writeJson(FX_KEY, fx); applyFx(); emit(); draw(); } })));
    }

    function draw() {
      clear(back).appendChild(el('div', { class: 'sheet tabs framed' },
        el('div', { class: 'sheet-tabs' },
          el('button', { type: 'button', class: 'chip' + (tab === 'menu' ? ' on' : ''), text: '🎛 Меню', onclick: function () { tab = 'menu'; draw(); } }),
          el('button', { type: 'button', class: 'chip' + (tab === 'decor' ? ' on' : ''), text: '🎄 Украшения', onclick: function () { tab = 'decor'; draw(); } })),
        tab === 'menu' ? menuTab() : decorTab(),
        el('div', { class: 'toolbar', style: 'margin:14px 0 0' },
          el('button', { class: 'btn', type: 'button', text: 'Закрыть', onclick: close }))));
    }
    draw();
    document.body.appendChild(back);
  }

  Quiz.settings = {
    open: open,
    fx: function () { return Object.assign({}, fx); },
    dock: effectiveDock
  };

  applyFx();
})();
