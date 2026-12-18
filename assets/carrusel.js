/* Carrusel 3D ([data-car]) (Alejandro, 18 dic): a la izquierda, la lista (icono con anillo de progreso + nombre; la activa
   se despliega con su texto); a la derecha, las pantallas en 3D. Cambia solo a ritmo medio y al pulsar.
   Transiciones para comparar con ?carrusel=1/2/3/4: 1 abanico (coverflow), 2 cilindro, 3 pila, 4 volteo. */
(function () {
  'use strict';
  var W = window, D = document;
  var MOVIL_A = /[?&]movil=a\b/.test(location.search);
  var STILL = /[?&]still=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var QM = +((/[?&]carrusel=([1-5])/.exec(location.search) || [])[1] || 0);
  function setup(root) {
    var items = [].slice.call(root.querySelectorAll('.car-it')), cards = [].slice.call(root.querySelectorAll('.car-card')), track = root.querySelector('.car-track');
    var N = cards.length, ms = +root.getAttribute('data-auto') || 6500, mode0 = QM || +root.getAttribute('data-mode') || 1, mode = mode0, cur = 0, pos = 0, t = 0, vis = false;
    /* En el móvil (salvo ?movil=a): cada pantalla se pinta a tamaño de ordenador y se escala al ancho, y cambian con volteo */
    var SW = 680, SH = +root.getAttribute('data-h') || 470;
    cards.forEach(function (c) { var w = D.createElement('div'); w.className = 'car-sc'; while (c.firstChild) w.appendChild(c.firstChild); c.appendChild(w); });
    function scale() {
      var mob = !MOVIL_A && W.innerWidth <= 640;
      root.classList.toggle('car-mob', mob);
      var nm = mob ? 4 : mode0; if (nm !== mode) { root.classList.remove('m' + mode); mode = nm; } root.classList.add('m' + mode);
      var cw = track.offsetWidth, k = mob ? cw / SW : 1;
      cards.forEach(function (c) { var w = c.firstChild; w.style.width = mob ? SW + 'px' : ''; w.style.height = mob ? SH + 'px' : ''; w.style.transform = mob ? 'scale(' + k + ')' : ''; });
      track.style.height = mob ? Math.round(SH * k) + 'px' : '';
    }
    scale(); root.style.setProperty('--auto', (ms / 1000) + 's');
    function rel(i) { var d = ((i - cur) % N + N) % N; if (d > N / 2) d -= N; return d; }
    function place() {
      var stepA = 360 / N, R = 0;
      if (mode === 2) { var cw = cards[0].offsetWidth || 500; R = Math.round(cw / 2 / Math.tan(Math.PI / N)) + 30; track.style.transform = 'translateZ(' + (-R) + 'px) rotateY(' + (-pos * stepA) + 'deg)'; }
      else track.style.transform = '';
      cards.forEach(function (c, i) {
        var d = rel(i), ad = Math.abs(d), tr = '', op = 1, z = 10 - ad;
        if (mode === 1) { tr = 'translateX(' + (d * 36) + '%) translateZ(' + (-ad * 300) + 'px) rotateY(' + (-d * 38) + 'deg) scale(' + (ad ? .86 : 1) + ')'; op = ad === 0 ? 1 : ad === 1 ? .45 : 0; }
        else if (mode === 2) { tr = 'rotateY(' + (i * stepA) + 'deg) translateZ(' + R + 'px)'; op = ad === 0 ? 1 : ad === 1 ? .35 : 0; }
        else if (mode === 3) {
          if (d >= 0) { tr = 'translateY(' + (-d * 26) + 'px) translateZ(' + (-d * 120) + 'px) scale(' + (1 - d * .03) + ')'; op = d === 0 ? 1 : d < 3 ? .55 - d * .15 : 0; }
          else { tr = 'translateX(-115%) translateZ(60px) rotateY(32deg)'; op = 0; }
        } else if (mode === 5) {
          if (ad <= 1) { tr = 'translateX(' + (d * 56) + '%) translateZ(' + (-ad * 220) + 'px) rotateY(' + (-d * 24) + 'deg) scale(' + (ad ? .8 : 1) + ')'; op = 1; }
          else { tr = 'translateX(' + (d > 0 ? 18 : -18) + '%) translateZ(-460px) scale(.7)'; op = 0; }
          c.style.filter = ad ? 'brightness(.55) saturate(.8)' : '';
        } else { tr = d === 0 ? 'rotateY(0deg)' : 'rotateY(' + (d > 0 ? 180 : -180) + 'deg)'; op = d === 0 ? 1 : 0; }
        c.style.transform = tr; c.style.opacity = op; c.style.zIndex = z; c.classList.toggle('on', d === 0);
      });
    }
    function sel(i, focus) {
      var d = rel(i); cur = i; pos += d;
      items.forEach(function (b, k) {
        var on = k === i, det = D.getElementById(b.getAttribute('aria-controls'));
        b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; b.classList.remove('run');
        if (det) { det.hidden = !on; det.classList.toggle('in', on); }
      });
      void items[i].offsetWidth; if (vis && !STILL) items[i].classList.add('run');
      if (focus) items[i].focus();
      place();
    }
    function arm() { clearTimeout(t); root.classList.toggle('paused', !vis); if (vis && !D.hidden && !STILL) { items[cur].classList.add('run'); t = setTimeout(function () { sel((cur + 1) % N); arm(); }, ms); } }
    items.forEach(function (b, k) {
      b.addEventListener('click', function () { sel(k); arm(); });
      b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); sel((cur + d + N) % N, true); arm(); } });
    });
    cards.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== cur) { sel(i); arm(); } }); });
    sel(0);
    W.addEventListener('resize', function () { scale(); place(); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; arm(); }, { threshold: .3 }).observe(root); else { vis = true; arm(); }
    D.addEventListener('visibilitychange', arm);
  }
  function init() { [].forEach.call(D.querySelectorAll('[data-car]'), setup); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
