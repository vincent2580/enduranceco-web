/* Portada · «De 0 a 100» en móvil y tableta (Alejandro, 30 dic): el marcador.
   El porcentaje está fijo en el centro y las etapas pasan a su lado: marca el número de una etapa justo cuando el centro de su texto (y de su icono) queda a su altura.
   Las cifras ruedan como un cuentakilómetros: pasa por todos los números, sin saltos. Los textos salen de la lista .mj; en pantallas anchas se ve la línea de siempre. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.querySelector('[data-metodo]'); if (!sec || !W.matchMedia) return;
  var q = (/[?&]icono=([a-d])\b/.exec(location.search) || [])[1] || 'a';
  var ICONOS = ['<path d="M34 92V77H24c-5 0-8-3-8-8V58l-8-4 9-15C19 20 33 8 52 8c22 0 38 16 38 37 0 14-7 24-16 31v16"/><circle cx="54" cy="42" r="19"/><path d="M62 34 57 46 46 50 51 38z"/>',
    '<circle cx="26" cy="70" r="18"/><circle cx="74" cy="70" r="18"/><path d="M9 64 22 20h16l5 44M91 64 78 20H62l-5 44M22 20V9h16v11M62 20V9h16v11M41 32h18M43 52h14"/><circle cx="26" cy="70" r="8"/><circle cx="74" cy="70" r="8"/>',
    '<path d="M8 40h20L72 14v66L28 60H8z"/><path d="M28 40v20M18 60l7 30h14l-8-30M81 34c6 7 6 19 0 26M86 20c9 14 9 40 0 54"/>',
    '<circle cx="42" cy="42" r="34"/><path d="M67 67 92 92M27 43l11 11 20-23"/>',
    '<path d="M14 10h54c4 0 6 2 6 6v36c0 4-2 6-6 6H36L20 72V58h-6c-4 0-6-2-6-6V16c0-4 2-6 6-6z"/><path d="M84 32h2c4 0 6 2 6 6v34c0 4-2 6-6 6h-4v14L66 78H46c-3 0-5-1-6-4"/><path d="M41 47C31 40 28 36 28 31c0-7 9-9 13-2 4-7 13-5 13 2 0 5-3 9-13 16z"/>',
    '<path d="M50 8c11 8 23 11 36 11v30c0 21-14 35-36 43-22-8-36-22-36-43V19c13 0 25-3 36-11z"/><path d="M50 32c13 0 21 7 21 16s-8 16-21 16c-3 0-6 0-8-1l-11 6 3-10c-3-3-5-7-5-11 0-9 8-16 21-16z"/>',
    '<path d="M50 8v78M28 92h44M50 86c-6 0-10 2-12 6M50 86c6 0 10 2 12 6M18 24h64M22 24 8 58h28L22 24zM78 24 64 58h28L78 24zM8 58c0 9 6 14 14 14s14-5 14-14M64 58c0 9 6 14 14 14s14-5 14-14"/>',
    '<path d="M72 44V18L62 8H18c-4 0-6 2-6 6v72c0 4 2 6 6 6h26M62 8v10h10M26 28h26M26 43h22M26 58h14"/><path d="M84 46l8 8-31 31-12 4 4-12z"/><path d="M76 54l8 8"/>',
    '<circle cx="50" cy="20" r="12"/><path d="M28 52c0-11 9-17 22-17s22 6 22 17z"/><circle cx="21" cy="70" r="8"/><path d="M8 92c0-7 5-11 13-11s13 4 13 11z"/><circle cx="79" cy="70" r="8"/><path d="M66 92c0-7 5-11 13-11s13 4 13 11zM50 60v14M50 74H37M50 74h13M42 69l-5 5 5 5M58 69l5 5-5 5"/>'];
  var mq = W.matchMedia('(max-width: 1060px)'), box = null, lis, rd, num, pista, marca, fijos, E, N, C = [], v = 0, meta = 0, raf = 0, pend = false, ant = 0, act = -1, alto = 62, ancho = 33;
  var QUIETO = /[?&]still=1\b/.test(location.search) || W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ico(i, c) { return '<svg class="ic' + (c || '') + '" viewBox="0 0 100 100" aria-hidden="true">' + ICONOS[i] + '</svg>'; }
  function monta() {
    E = [].map.call(sec.querySelectorAll('.mj li'), function (li) { return { n: +li.querySelector('.dot').textContent, b: li.querySelector('b').innerHTML, t: li.querySelector('p').innerHTML }; }); N = E.length;
    function tira(cero) { var h = '<u>' + cero + '</u>'; for (var i = 1; i < 10; i++) h += '<u>' + i + '</u>'; return '<span>' + h + '<u>0</u></span>'; }      // 0…9 y otra vez 0, para dar la vuelta sin corte
    box = D.createElement('div'); box.className = 'cm cm-' + q;
    box.innerHTML = '<div class="pista" aria-hidden="true"><div class="marca">' + (q === 'd' ? '<div class="fijos">' + E.map(function (e, i) { return ico(i); }).join('') + '</div>' : '') + '<div class="num"><div><span><u></u><u>1</u></span>' + tira('') + tira('0') + '</div><em>%</em></div></div></div><ol>' +
      E.map(function (e, i) { return '<li>' + ico(i) + (q === 'b' ? ico(i, ' bo') : '') + '<div class="tx"><b><span class="oc">' + e.n + ' %: </span>' + e.b + '</b><p>' + e.t + '</p></div></li>'; }).join('') + '</ol>';
    sec.querySelector('.m-content').appendChild(box);
    lis = [].slice.call(box.querySelectorAll('li')); rd = box.querySelectorAll('.num span'); num = box.querySelector('.num'); pista = box.querySelector('.pista'); marca = box.querySelector('.marca'); fijos = [].slice.call(box.querySelectorAll('.fijos .ic'));
    W.addEventListener('scroll', function () { if (!pend && mq.matches) { pend = true; requestAnimationFrame(mira); } }, { passive: true });
    var an = W.innerWidth; W.addEventListener('resize', function () { if (mq.matches && W.innerWidth !== an) { an = W.innerWidth; coloca(); } });      // solo si cambia el ancho: la barra del navegador móvil también dispara «resize» al bajar
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { if (mq.matches) coloca(); });
  }
  function coloca() {                                          // la pista empieza en el centro del primer texto y acaba en el del último: así el número arranca y termina alineado
    var o = box.getBoundingClientRect().top; alto = marca.offsetHeight; ancho = rd[2].offsetWidth;
    C = lis.map(function (l) { var r = l.getBoundingClientRect(); return r.top + r.height / 2 - o; });
    pista.style.top = (C[0] - alto / 2) + 'px'; pista.style.height = (C[N - 1] - C[0] + alto) + 'px';
    var barra = D.querySelector('.topbar'), llega = (barra ? barra.offsetHeight : 64) + o - sec.getBoundingClientRect().top + C[0], centro = W.innerHeight / 2 + 20;      // con la sección recién llegada arriba, el primero ya está alineado y en 0
    marca.style.top = (Math.max(W.innerHeight * .4, Math.min(centro, llega)) - alto / 2) + 'px'; mira(); pinta();
  }
  function mira() {
    pend = false; var r = marca.getBoundingClientRect(), y = r.top + r.height / 2 - box.getBoundingClientRect().top, k = 0, i, m, z = box.querySelector('.ic') ? lis[0].querySelector('.ic').clientHeight || 124 : 124;
    for (i = 0; i < N; i++) if (C[i] <= y + .5) k = i;
    var f = k < N - 1 ? Math.max(0, Math.min(1, (y - C[k]) / (C[k + 1] - C[k]))) : 0; m = f > .5 ? k + 1 : k;                   // se enciende la etapa que está más cerca
    meta = Math.round(E[k].n + (k < N - 1 ? (E[k + 1].n - E[k].n) * f : 0));
    if (q === 'a' || q === 'b') lis.forEach(function (l, j) { var c = 1 - Math.min(1, Math.max(0, Math.abs(C[j] - y) - z * .12) / (z * .62)); c = c * c * (3 - 2 * c); if (l._c !== c) { l._c = c; l.style.setProperty('--c', c.toFixed(3)); } });
    if (m !== act) { act = m; [lis, fijos].forEach(function (g) { g.forEach(function (l, j) { l.classList.toggle('now', j === m); }); }); }
    if (QUIETO) { v = meta; pinta(); } else if (!raf && Math.abs(meta - v) > .001) { ant = 0; raf = requestAnimationFrame(rueda); }
  }
  function rueda(t) {
    var dt = ant ? Math.min(50, t - ant) : 16; ant = t; v += (meta - v) * (1 - Math.exp(-dt / 120)); if (Math.abs(meta - v) < .004) v = meta;
    pinta(); raf = v === meta ? 0 : requestAnimationFrame(rueda);
  }
  function pinta() {
    var u = v % 10, d = Math.floor(v / 10), dd = d % 10, llev = Math.max(0, u - 9), c = Math.floor(v / 100), cl = dd === 9 ? llev : 0;     // la decena solo gira cuando la unidad pasa de 9 a 0
    [c + cl, dd + llev, u].forEach(function (p, i) { rd[i].style.transform = 'translate3d(0,' + (-p * alto).toFixed(2) + 'px,0)'; });
    if (v >= 100) rd[1].style.transform = 'translate3d(0,' + (-10 * alto) + 'px,0)';
    var hay = Math.min(1, d ? 1 : llev) + Math.min(1, c + cl);                                                                             // cifras a la vista: el número se mantiene centrado con una, dos o tres
    num.style.transform = 'translate3d(' + (-(2 - hay) * ancho / 2).toFixed(2) + 'px,0,0)';
  }
  function pon() {
    if (mq.matches) { if (!box) monta(); sec.classList.add('con-cm'); coloca(); v = meta; pinta(); }
    else if (sec.classList.contains('con-cm')) { sec.classList.remove('con-cm'); W.dispatchEvent(new Event('resize')); }
  }
  pon(); if (mq.addEventListener) mq.addEventListener('change', pon); else if (mq.addListener) mq.addListener(pon);
  /* selector, solo para comparar en la vista previa */
  if (/[?&]icono=/.test(location.search) && mq.matches) { var s = D.createElement('nav'); s.className = 'cm-sel'; s.setAttribute('aria-label', 'Opciones para comparar'); s.innerHTML = ['a', 'b', 'c', 'd'].map(function (k) { return '<a href="?icono=' + k + '#metodo"' + (k === q ? ' aria-current="true"' : '') + '>' + k.toUpperCase() + '</a>'; }).join(''); D.body.appendChild(s); }
})();
