/* IA y CRM (Alejandro, 18 dic): el símbolo del menú se vuelve oscuro (con la franja de arriba en azul) justo en la parte
   que pasa por encima de una franja clara; en las oscuras sigue blanco. La transición sigue el borde de la franja. */
(function () {
  'use strict';
  var W = window, D = document;
  var mark = D.querySelector('.ia-top .lk-tono'); if (!mark) return;
  var secs = [], ticking = false;
  function lum(c) { var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); if (!m || (m[4] !== undefined && +m[4] < .5)) return -1; return (.2126 * m[1] + .7152 * m[2] + .0722 * m[3]) / 255; }
  function collect() {
    secs = [].slice.call(D.querySelectorAll('main section, main > div > section, footer')).filter(function (s) { return lum(getComputedStyle(s).backgroundColor) > .6; });
  }
  function set() {
    ticking = false;
    var r = mark.getBoundingClientRect(), a = r.top, b = r.bottom, h = b - a, top = h, bot = h;
    if (h > 0) secs.forEach(function (s) {
      var q = s.getBoundingClientRect(); if (q.bottom <= a || q.top >= b) return;
      var t = Math.max(0, q.top - a), u = Math.max(0, b - q.bottom);
      if (t + u < top + bot) { top = t; bot = u; }
    });
    mark.style.clipPath = 'inset(' + top.toFixed(1) + 'px 0 ' + Math.min(h, bot).toFixed(1) + 'px 0)';
  }
  function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(set); } }
  function init() { collect(); set(); }
  W.addEventListener('scroll', req, { passive: true });
  W.addEventListener('resize', function () { collect(); req(); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  W.addEventListener('load', init);
})();
