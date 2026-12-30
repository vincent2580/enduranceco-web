/* Portada · «De 0 a 100» en móvil y tableta (Alejandro, 30 dic): nueve recuadros con icono, porcentaje fijo y texto.
   Los textos salen de la lista .mj de la página; en pantallas anchas se ve la línea de siempre. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.querySelector('[data-metodo]'); if (!sec || !W.matchMedia) return;
  var q = (/[?&]caja=([a-d])\b/.exec(location.search) || [])[1] || 'a', PC = [0, 10, 25, 35, 50, 65, 80, 95, 100];
  var ICONOS = ['<path d="M34 92V77H24c-5 0-8-3-8-8V58l-8-4 9-15C19 20 33 8 52 8c22 0 38 16 38 37 0 14-7 24-16 31v16"/><circle cx="54" cy="42" r="19"/><path d="M62 34 57 46 46 50 51 38z"/>',
    '<circle cx="26" cy="70" r="18"/><circle cx="74" cy="70" r="18"/><path d="M9 64 22 20h16l5 44M91 64 78 20H62l-5 44M22 20V9h16v11M62 20V9h16v11M41 32h18M43 52h14"/><circle cx="26" cy="70" r="8"/><circle cx="74" cy="70" r="8"/>',
    '<path d="M8 40h20L72 14v66L28 60H8z"/><path d="M28 40v20M18 60l7 30h14l-8-30M81 34c6 7 6 19 0 26M86 20c9 14 9 40 0 54"/>',
    '<circle cx="42" cy="42" r="34"/><path d="M67 67 92 92M27 43l11 11 20-23"/>',
    '<path d="M14 10h54c4 0 6 2 6 6v36c0 4-2 6-6 6H36L20 72V58h-6c-4 0-6-2-6-6V16c0-4 2-6 6-6z"/><path d="M84 32h2c4 0 6 2 6 6v34c0 4-2 6-6 6h-4v14L66 78H46c-3 0-5-1-6-4"/><path d="M41 47C31 40 28 36 28 31c0-7 9-9 13-2 4-7 13-5 13 2 0 5-3 9-13 16z"/>',
    '<path d="M50 8c11 8 23 11 36 11v30c0 21-14 35-36 43-22-8-36-22-36-43V19c13 0 25-3 36-11z"/><path d="M50 32c13 0 21 7 21 16s-8 16-21 16c-3 0-6 0-8-1l-11 6 3-10c-3-3-5-7-5-11 0-9 8-16 21-16z"/>',
    '<path d="M50 8v78M28 92h44M50 86c-6 0-10 2-12 6M50 86c6 0 10 2 12 6M18 24h64M22 24 8 58h28L22 24zM78 24 64 58h28L78 24zM8 58c0 9 6 14 14 14s14-5 14-14M64 58c0 9 6 14 14 14s14-5 14-14"/>',
    '<path d="M72 44V18L62 8H18c-4 0-6 2-6 6v72c0 4 2 6 6 6h26M62 8v10h10M26 28h26M26 43h22M26 58h14"/><path d="M84 46l8 8-31 31-12 4 4-12z"/><path d="M76 54l8 8"/>',
    '<circle cx="50" cy="20" r="12"/><path d="M28 52c0-11 9-17 22-17s22 6 22 17z"/><circle cx="21" cy="70" r="8"/><path d="M8 92c0-7 5-11 13-11s13 4 13 11z"/><circle cx="79" cy="70" r="8"/><path d="M66 92c0-7 5-11 13-11s13 4 13 11zM50 60v14M50 74H37M50 74h13M42 69l-5 5 5 5M58 69l5 5-5 5"/>'];
  var mq = W.matchMedia('(max-width: 1060px)'), box = null, lis, pend = false;
  function color(k) { return 'rgb(' + [[22, 52, 96], [63, 208, 255]].reduce(function (a, b) { return a.map(function (x, j) { return Math.round(x + (b[j] - x) * k); }); }) + ')'; }
  function monta() {
    box = D.createElement('div'); box.className = 'cm cm-' + q;
    box.innerHTML = '<ol>' + [].map.call(sec.querySelectorAll('.mj li'), function (li, i) {
      return '<li style="--n:' + PC[i] + ';--f:' + color(PC[i] / 100) + ';--c:' + (PC[i] > 45 ? '#0B1220' : '#fff') + '"><div class="iz"><svg class="ic" viewBox="0 0 100 100" aria-hidden="true">' + ICONOS[i] + '</svg><span class="pc">' + PC[i] + '%</span></div><div class="tx"><b>' + li.querySelector('b').innerHTML + '</b><p>' + li.querySelector('p').innerHTML + '</p></div></li>'; }).join('') + '</ol>';
    sec.querySelector('.m-content').appendChild(box); lis = [].slice.call(box.querySelectorAll('li'));
    if (q === 'b') { if ('IntersectionObserver' in W) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }); }, { threshold: .45 }); lis.forEach(function (l) { io.observe(l); }); } else lis.forEach(function (l) { l.classList.add('visto'); }); }
    if (q === 'c') { W.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(mira); } }, { passive: true }); mira(); }
  }
  function mira() { pend = false; var y = W.innerHeight * .55, k = 0; lis.forEach(function (l, i) { if (l.getBoundingClientRect().top <= y) k = i; }); lis.forEach(function (l, i) { l.classList.toggle('hecho', i <= k); l.classList.toggle('now', i === k); }); }
  function pon() {
    if (mq.matches) { sec.classList.add('con-cm'); if (!box) monta(); }
    else if (sec.classList.contains('con-cm')) { sec.classList.remove('con-cm'); W.dispatchEvent(new Event('resize')); }
  }
  pon(); if (mq.addEventListener) mq.addEventListener('change', pon); else if (mq.addListener) mq.addListener(pon);
  /* selector, solo para comparar en la vista previa */
  if (/[?&]caja=/.test(location.search) && mq.matches) { var s = D.createElement('nav'); s.className = 'cm-sel'; s.setAttribute('aria-label', 'Opciones para comparar'); s.innerHTML = ['a', 'b', 'c', 'd'].map(function (k) { return '<a href="?caja=' + k + '#metodo"' + (k === q ? ' aria-current="true"' : '') + '>' + k.toUpperCase() + '</a>'; }).join(''); D.body.appendChild(s); }
})();
