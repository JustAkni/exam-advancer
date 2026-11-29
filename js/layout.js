/* =====================================================================
<<<<<<< HEAD
   js/layout.js — верхняя шапка (hot-bar) на всех страницах.
   Слева — название, по центру — навигация, справа три круглые кнопки:
     ⚙️ настройки (меню и украшения)  ·  🕰️/🪵 дизайн  ·  🌙/☀️ тема.
   В новом дизайне шапка — деревянная планка, в старом — красно-белая.
   Высота шапки записывается в CSS-переменную --hb (на неё опираются
   положение меню, заголовка и таймера), поэтому ничего не наезжает.
   Подключается ПОСЛЕ store.js/settings.js и ДО theme.js: theme.js цепляет
   обработчики к кнопкам #themeToggle и #designToggle, которые создаёт этот файл.
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
   js/layout.js — общие элементы страницы:
   • две круглые кнопки в правом верхнем углу: 🕰️/🎸 (дизайн) и 🌙/☀️ (тема);
   • верхняя шапка (hot-bar) с навигацией — её видно ТОЛЬКО в старом дизайне
     (в новом она скрыта через CSS, навигация там — записки на доске).
   Подключается ПОСЛЕ store.js и ДО theme.js: theme.js цепляет обработчики
   к кнопкам #themeToggle и #designToggle, которые создаёт этот файл.
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
   ===================================================================== */
(function () {
  'use strict';
  Quiz.need('config', 'u');
  var cfg = Quiz.config, el = Quiz.u.el;

  function build() {
    if (document.getElementById('themeToggle')) return;
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    function link(href, text) {
      return el('a', { class: 'nav-btn-text' + (page === href ? ' active' : ''), href: href, text: text });
    }
    document.body.insertBefore(el('header', { class: 'hot-bar' },
      el('a', { class: 'logo-area', href: cfg.HOME_PAGE, text: cfg.SITE_TITLE }),
      el('nav', { class: 'top-nav-links' },
        link('index.html', '🏠 Главный экран'),
        link('compiler.html', '🧩 Компилятор тестов'),
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
        link('admin.html', '✏️ Редактор')),
      el('div', { class: 'nav-actions' },
        el('button', { id: 'settingsToggle', class: 'hb-btn', type: 'button', title: 'Настройки: меню и украшения', 'aria-label': 'Настройки', text: '⚙️',
          onclick: function () { if (Quiz.settings) Quiz.settings.open(); } }),
        el('button', { id: 'designToggle', class: 'hb-btn', type: 'button' }),
        el('button', { id: 'themeToggle', class: 'hb-btn', type: 'button', title: 'Сменить тему' })));
    document.body.insertBefore(bar, document.body.firstChild);

    function measure() { document.documentElement.style.setProperty('--hb', bar.offsetHeight + 'px'); }
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);
    window.addEventListener('resize', measure);
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
        link('admin.html', '✏️ Редактор'))), document.body.firstChild);

    document.body.appendChild(el('button', { id: 'designToggle', class: 'fab fab-design', type: 'button' }));
    document.body.appendChild(el('button', { id: 'themeToggle', class: 'fab', type: 'button', title: 'Сменить тему' }));
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
  Quiz.layout = { build: build };
})();
