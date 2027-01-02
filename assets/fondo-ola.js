/* Portada y resto de páginas con [data-ola] (Alejandro, 18 dic): la ola de puntos de fondo, fija en la pantalla.
   La ola no se desplaza al bajar: siempre está en el mismo sitio de la pantalla; lo que cambia es la franja que hay debajo
   (en las oscuras, puntos claros; en las claras, puntos azul oscuro). Cada franja la dibuja en su propio lienzo. */
(function () {
  'use strict';
  var W = window, D = document;
  var STILL = /[?&]still=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var t0 = performance.now();
  function now() { return STILL ? 4 : (performance.now() - t0) / 1000 + 4; }
  // la misma fórmula que el resto de la web; «top» = dónde está el lienzo en la pantalla
  function ola(c, cw, ch, top, rgb, k) {
    var g = 26, T = now(), y0 = Math.floor(top / g) * g, N = 14, cubo = [], n; for (n = 0; n <= N; n++) cubo.push([]);
    for (var gx = -g; gx < cw + g; gx += g) for (var gy = y0 - g * 2; gy < top + ch + g * 2; gy += g) {
      var p1 = gx * .011 + T * .7, p2 = gy * .016 - T * .55, p3 = (gx + gy) * .006 + T * .4, zh = Math.sin(p1) + Math.sin(p2) + Math.sin(p3);
      var px = gx + Math.cos(p1) * 19 + Math.cos(p3) * 12, py = gy + Math.cos(p2) * 17 + Math.cos(p3) * 12 + zh * 5 - top, lift = (zh + 3) / 6;
      if (py < -6 || py > ch + 6) continue;
      cubo[Math.round(lift * lift * N)].push(px, py, .5 + 1.5 * lift);
    }
    // (31 dic) velocidad: los puntos se pintan en 15 tandas por transparencia, no de uno en uno
    for (n = 0; n <= N; n++) { var q = cubo[n]; if (!q.length) continue; c.fillStyle = 'rgba(' + rgb + ',' + (Math.min(.8, .08 + .5 * n / N) * k).toFixed(3) + ')'; c.beginPath(); for (var i = 0; i < q.length; i += 3) { c.moveTo(q[i] + q[i + 2], q[i + 1]); c.arc(q[i], q[i + 1], q[i + 2], 0, 6.283); } c.fill(); }
  }
  W.__olaFija = ola;
  var LIST = [['inicio', '110,210,250', .72], ['metodo', '110,210,250', .72], ['servicios', '0,92,135', .42], ['crm', '110,210,250', .72], ['como', '110,210,250', .72], ['para-quien', '0,92,135', .42]];
  var B = [];
  function init() {
    var list = D.body.classList.contains('p-index') ? LIST.slice() : [];
    [].forEach.call(D.querySelectorAll('[data-ola]'), function (s) { var dk = s.getAttribute('data-ola') !== 'light'; if (!s.id) s.id = 'ola-' + Math.random().toString(36).slice(2, 7); list.push([s.id, dk ? '110,210,250' : '0,92,135', dk ? .72 : .42]); });
    list.forEach(function (it) {
      var s = D.getElementById(it[0]); if (!s) return;
      var c = D.createElement('canvas'); c.className = 'ola-bg'; c.setAttribute('aria-hidden', 'true'); s.insertBefore(c, s.firstChild);
      if (getComputedStyle(s).position === 'static') s.style.position = 'relative';
      s.classList.add('ola-clip');
      B.push({ s: s, c: c, x: c.getContext('2d'), rgb: it[1], k: it[2] });
    });
    tick();
  }
  // (18 dic, b) cada lienzo es fijo y del tamaño de la pantalla; la franja lo recorta (clip-path). Así la ola no depende del scroll:
  // se queda quieta como un vídeo de fondo y lo demás pasa por encima, sin arrastre.
  // (29 dic) velocidad: 30 imágenes por segundo, nitidez 1 en táctil (son puntos difusos) y en pausa con la pestaña oculta
  var TOQUE = W.matchMedia && W.matchMedia('(pointer: coarse)').matches, ult = -99, pausa = 0;
  function tick(ts) {
    if (!STILL) {
      requestAnimationFrame(tick); var ah = performance.now();
      if (W.__quieto > ah) { if (!pausa) pausa = ah; return; } if (pausa) { t0 += ah - pausa; pausa = 0; }   // en pausa mientras se mueve «¿Quién eres?» (quien.js); sigue donde estaba
      if (ts && ts - ult < (TOQUE ? 48 : 31)) return; ult = ts || 0;
    }
    var dpr = Math.min(W.devicePixelRatio || 1, TOQUE ? 1 : 1.5), vh = W.innerHeight, vw = D.documentElement.clientWidth;
    B.forEach(function (b) {
      var r = b.s.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      if (b.c.width !== Math.round(vw * dpr) || b.c.height !== Math.round(vh * dpr)) { b.c.width = Math.round(vw * dpr); b.c.height = Math.round(vh * dpr); }
      b.x.setTransform(dpr, 0, 0, dpr, 0, 0); b.x.clearRect(0, 0, vw, vh); ola(b.x, vw, vh, 0, b.rgb, b.k);
    });
  }
  if (STILL) W.addEventListener('scroll', function () { requestAnimationFrame(tick); }, { passive: true });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
