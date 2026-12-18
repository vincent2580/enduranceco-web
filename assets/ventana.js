/* Ventanas de navegador con pestañas ([data-bw]) (Alejandro, 18 dic): cambian solas cada data-auto ms y al pulsarlas;
   se paran cuando no se ven. La barra de dirección muestra la pestaña activa. */
(function () {
  'use strict';
  var W = window, D = document;
  var STILL = /[?&]still=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function setup(bw) {
    var tabs = [].slice.call(bw.querySelectorAll('.bw-tab')), slug = bw.querySelector('.bw-slug'), ms = +bw.getAttribute('data-auto') || 7000, t = 0, vis = false, cur = 0;
    bw.style.setProperty('--auto', (ms / 1000) + 's');
    function panel(b) { return D.getElementById(b.getAttribute('aria-controls')); }
    function sel(i, focus) {
      cur = i;
      tabs.forEach(function (b, k) { var on = k === i, p = panel(b); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.remove('run'); if (p) { p.hidden = !on; p.classList.toggle('in', on); [].forEach.call(D.querySelectorAll('[data-bw-for="' + p.id + '"]'), function (t) { t.hidden = !on; t.classList.toggle('in', on); }); } });
      void tabs[i].offsetWidth; if (vis && !STILL) tabs[i].classList.add('run');
      if (slug) slug.textContent = tabs[i].getAttribute('data-slug') || '';
      if (focus) tabs[i].focus();
      var strip = tabs[i].parentNode; if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: tabs[i].offsetLeft - 40, behavior: 'smooth' });
    }
    function arm() { clearTimeout(t); bw.classList.toggle('paused', !vis); if (vis && !D.hidden && !STILL) { tabs[cur].classList.add('run'); t = setTimeout(function () { sel((cur + 1) % tabs.length); arm(); }, ms); } }
    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () { sel(k); arm(); });
      b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); sel((cur + d + tabs.length) % tabs.length, true); arm(); } });
    });
    sel(0);
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; arm(); }, { threshold: .3 }).observe(bw); else { vis = true; arm(); }
    D.addEventListener('visibilitychange', arm);
  }
  function init() { [].forEach.call(D.querySelectorAll('[data-bw]'), setup); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
