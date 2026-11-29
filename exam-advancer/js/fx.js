/* =====================================================================
   js/fx.js — снегопад (холст поверх страницы, клики не перехватывает).
   Включается/выключается в ⚙ → «Украшения» → «Снегопад» (Quiz.settings → Quiz.fx.setSnow).
   Экономия: число снежинок зависит от размера экрана, анимация стоит на паузе,
   когда вкладка скрыта; при «уменьшить движение» в системе снег не рисуется.
   Цвет снега подстраивается: белый на фоне-картинке и в тёмной теме,
   голубоватый — на светлом «старом» дизайне.
   ===================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = null, ctx = null, flakes = [], raf = 0, last = 0, W = 0, H = 0;

  function color() {
    var h = document.documentElement;
    return h.getAttribute('data-design') === 'classic' && h.getAttribute('data-theme') !== 'dark' ? '110,150,215' : '255,255,255';
  }
  function target() { return Math.max(18, Math.min(110, Math.round(W * H / 14000))); }
  function flake(top) {
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 1 + Math.random() * 2.8, v: 22 + Math.random() * 38,
             a: Math.random() * 6.28, s: 0.4 + Math.random() * 0.9, o: 0.45 + Math.random() * 0.5 };
  }
  function resize() {
    if (!canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = target();
    while (flakes.length < n) flakes.push(flake(false));
    flakes.length = n;
  }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    ctx.clearRect(0, 0, W, H);
    var c = color();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.x += Math.sin(f.a + t / 1000 * f.s) * 18 * dt + 6 * dt;
      if (f.y > H + 6) { flakes[i] = flake(true); continue; }
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      ctx.beginPath(); ctx.fillStyle = 'rgba(' + c + ',' + f.o + ')'; ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
  }
  function start() {
    if (reduce || canvas) return;
    canvas = document.createElement('canvas'); canvas.className = 'snowfall'; canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas); ctx = canvas.getContext('2d');
    resize(); last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf); raf = 0;
    if (canvas) { canvas.remove(); canvas = null; ctx = null; flakes = []; }
  }
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (!canvas) return;
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  Quiz.fx = {
    setSnow: function (on) {
      if (!document.body) { document.addEventListener('DOMContentLoaded', function () { Quiz.fx.setSnow(on); }); return; }
      if (on) start(); else stop();
    }
  };
  /* settings.js мог загрузиться раньше и уже вызвать setSnow до появления Quiz.fx */
  if (Quiz.settings) Quiz.fx.setSnow(Quiz.settings.fx().fall);
})();
