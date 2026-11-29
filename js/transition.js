/* =====================================================================
   js/transition.js — анимация перехода между страницами.

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
   Как выглядит: клик по внутренней ссылке → окно размывается, а по экрану
   «лепестками» падают торты 🍰, печенье 🍪 и чай 🍵 — их сносит ветром, и всё
   исчезает вместе с окном. Новая страница выходит из размытия, а последние
   «лепестки» ещё долетают.

   Как устроено:
   • слой .pt-layer (backdrop-filter: blur) + .petal — см. блок «ПЕРЕХОД» в style.css;
   • перед уходом ставится флаг sessionStorage 'pt'; маленький скрипт в <head> новой
     страницы видит его и ставит html.pt-arrive — размытие закрывает экран ДО первой
     отрисовки (без вспышки) и потом само сходит на нет.
   • Выключается: в ⚙ → «Украшения» → «Анимация перехода» или если в системе включено
     «уменьшить движение». Тогда страницы переключаются мгновенно.
   Ссылки с target="_blank", download, якоря и чужие сайты не трогаются.
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
   Как работает: клик по внутренней ссылке → по экрану наискосок выезжает
   деревянный «занавес» (.curtain) → страница меняется → на новой странице
   занавес уезжает в другую сторону, а панели и записки появляются сами (CSS).

   Новая страница узнаёт, что пришла «через занавес», по флагу sessionStorage 'pt':
   его читает маленький скрипт в <head> каждой страницы и ставит класс
   html.pt-arrive (занавес уже закрывает экран до первой отрисовки — без «вспышки»).

   Отключается само, если в системе включено «уменьшить движение».
   Ссылки с target="_blank", download, якоря и ссылки на другие сайты не трогаются.
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
   ===================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
  var busy = false, layer = null;
  var ITEMS = ['🍰', '🍪', '🍵', '🍰', '🍪', '🍵', '🍰', '🍪'];   // чай — в каждой «горсти»
  var LEAVE_MS = 850;

  function enabled() {
    if (reduce) return false;
    try { var f = JSON.parse(localStorage.getItem('fx.v1') || 'null'); return !(f && f.transit === false); } catch (e) { return true; }
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* count «лепестков»; arrive — быстрые, долетающие остатки на новой странице */
  function petals(count, arrive) {
    var box = document.createElement('div');
    box.className = 'pt-layer' + (arrive ? ' arrive' : '');
    for (var i = 0; i < count; i++) {
      var p = document.createElement('div'), s = document.createElement('span');
      p.className = 'petal'; s.textContent = ITEMS[i % ITEMS.length];
      var dur = arrive ? rnd(0.7, 1.1) : rnd(0.75, 1.0);
      p.style.setProperty('--x', rnd(-5, 95) + 'vw');
      p.style.setProperty('--fs', rnd(1.5, 3.1) + 'rem');
      p.style.setProperty('--dur', dur + 's');
      p.style.setProperty('--delay', (arrive ? rnd(0, 0.15) : rnd(0, 0.3)) + 's');
      s.style.setProperty('--dx', rnd(18, 70) + 'vw');        // ветер сносит вправо, к концу сильнее
      s.style.setProperty('--r0', rnd(-40, 40) + 'deg');
      s.style.setProperty('--r1', rnd(160, 540) * (Math.random() < 0.5 ? -1 : 1) + 'deg');
      p.appendChild(s); box.appendChild(p);
    }
    document.body.appendChild(box);
    return box;
  }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
  var busy = false, curtain = null;
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d

  function go(url) {
    if (busy) return;
    busy = true;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
    layer = petals(window.innerWidth < 700 ? 14 : 24, false);
    void layer.offsetWidth;                     // зафиксировать начальное состояние, затем запустить размытие
    layer.classList.add('go');
    try { sessionStorage.setItem('pt', '1'); } catch (e) { /* приватный режим */ }
    setTimeout(function () { window.location.href = url; }, LEAVE_MS);
  }

  document.addEventListener('click', function (e) {
    if (!enabled() || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
    curtain = document.createElement('div');
    curtain.className = 'curtain';
    document.body.appendChild(curtain);
    void curtain.offsetWidth;                 // запустить CSS-анимацию
    curtain.classList.add('go');
    try { sessionStorage.setItem('pt', '1'); } catch (e) { /* приватный режим */ }
    setTimeout(function () { window.location.href = url; }, 430);
  }

  document.addEventListener('click', function (e) {
    if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u;
    try { u = new URL(a.href, window.location.href); } catch (err) { return; }
    if (u.origin !== window.location.origin) return;
    if (u.pathname === window.location.pathname && u.search === window.location.search) return; // тот же адрес / якорь
    e.preventDefault();
    go(u.href);
  });

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
  /* новая страница: дать долететь паре «лепестков» и снять флаг размытия */
  function arrived() {
    var h = document.documentElement;
    if (!h.classList.contains('pt-arrive')) return;
    if (enabled()) { var l = petals(10, true); setTimeout(function () { l.remove(); }, 1500); }
    setTimeout(function () { h.classList.remove('pt-arrive'); }, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrived); else arrived();

  /* «Назад» из кэша браузера: убрать застывший слой */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      busy = false;
      if (layer) { layer.remove(); layer = null; }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
=======
  /* Возврат кнопкой «Назад»: страница достаётся из кэша вместе с закрытым занавесом — убираем. */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      busy = false;
      if (curtain) { curtain.remove(); curtain = null; }
>>>>>>> e00ed1aa5a04c9021f68d4cc0dcc35fddecd3dc1
>>>>>>> dbb78f7e63d952c08483847cb3cfd8ff288d5c97
>>>>>>> eb904542e95033bbd004d1c077971fb1b93e7b7d
      document.documentElement.classList.remove('pt-arrive');
    }
  });
})();
