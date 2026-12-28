/* IA y CRM (Alejandro, 18 dic): el símbolo del menú se vuelve oscuro (con la franja de arriba en azul) justo en la parte
   que pasa por encima de una franja clara; en las oscuras sigue blanco. La transición sigue el borde de la franja. */
(function () {
  'use strict';
  var W = window, D = document;
  var mark = D.querySelector('.ia-top .lk-tono'); if (!mark) return;
  var secs = [], ticking = false;
  function lum(c) { var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); if (!m || (m[4] !== undefined && +m[4] < .5)) return -1; return (.2126 * m[1] + .7152 * m[2] + .0722 * m[3]) / 255; }
  function collect() {
    secs = [].slice.call(D.querySelectorAll('main section, main > div > section, footer')).filter(function (s) { return s.getAttribute('data-ola') === 'light' || lum(getComputedStyle(s).backgroundColor) > .6; });   // (28 dic) también las franjas claras con fondo degradado (p. ej. «IA integrada…»)
  }
  function set() {
    ticking = false;
    var r = mark.getBoundingClientRect(), a = r.top, b = r.bottom, h = b - a, top = h, bot = h;
    if (h > 0) secs.forEach(function (s) {
      var q = s.getBoundingClientRect(); if (q.bottom <= a || q.top >= b) return;
      var t = Math.max(0, q.top - a), u = Math.max(0, b - q.bottom);
      top = Math.min(top, t); bot = Math.min(bot, u);   // (28 dic) dos franjas claras seguidas: el símbolo, oscuro de punta a punta
    });
    mark.style.clipPath = 'inset(' + top.toFixed(1) + 'px 0 ' + Math.min(h, bot).toFixed(1) + 'px 0)';
  }
  function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(set); } }
  // al quedarse solo, el símbolo se desplaza para guardar con el contenido el mismo margen que «¿Hablamos 15 minutos?» al otro lado
  var link = D.querySelector('.ia-top .brandlink'), btn = D.querySelector('.ia-top .topbar-in > .btn'), ico = D.querySelector('.ia-top .lk-ico');
  function place() {
    if (!link || !btn || !ico) return;
    var wr = D.querySelector('main .wrap'); if (!wr || W.innerWidth <= 1060) { link.style.setProperty('--ico-x', '0px'); return; }
    var cs = getComputedStyle(wr), r = wr.getBoundingClientRect(), L = r.left + parseFloat(cs.paddingLeft), R = r.right - parseFloat(cs.paddingRight);
    var b = btn.getBoundingClientRect(), i0 = link.getBoundingClientRect().left, iw = ico.getBoundingClientRect().width * .195 || 54, target;
    if (b.left >= R) target = L - (b.left - R) - iw; else target = L - (b.right - R);
    link.style.setProperty('--ico-x', Math.max(0, target - i0).toFixed(1) + 'px');
  }
  function init() { collect(); place(); set(); }
  W.addEventListener('scroll', req, { passive: true });
  W.addEventListener('resize', function () { collect(); place(); req(); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
  W.addEventListener('load', init);
})();
