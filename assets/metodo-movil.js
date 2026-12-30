/* Portada · «De 0 a 100» en móvil y tableta (Alejandro, 30 dic): el marcador.
   El porcentaje sale de cuánto se ha bajado entre una etapa y la siguiente, y las cifras ruedan como un cuentakilómetros: pasa por todos los números, sin saltos.
   Los textos salen de la lista .mj de la página; en pantallas anchas se ve la línea de siempre. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.querySelector('[data-metodo]'); if (!sec || !W.matchMedia) return;
  var mq = W.matchMedia('(max-width: 1060px)'), box = null, lis, rd, ba, fs, E, N, v = 0, meta = 0, raf = 0, ant = 0, act = -1, alto = 58;
  var QUIETO = /[?&]still=1\b/.test(location.search) || W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fase(i) { return i === N - 1 ? '' : i >= 6 ? 'Cierre' : i >= 3 ? 'Servicio' : 'Presentación'; }
  function monta() {
    E = [].map.call(sec.querySelectorAll('.mj li'), function (li) { return { n: +li.querySelector('.dot').textContent, b: li.querySelector('b').innerHTML, t: li.querySelector('p').innerHTML }; }); N = E.length;
    function tira(cero) { var h = '<u>' + cero + '</u>'; for (var i = 1; i < 10; i++) h += '<u>' + i + '</u>'; return '<span>' + h + '<u>0</u></span>'; }      // 0…9 y otra vez 0, para dar la vuelta sin corte
    box = D.createElement('div'); box.className = 'cm';
    box.innerHTML = '<div class="marca" aria-hidden="true"><div class="num"><span><u></u><u>1</u></span>' + tira('') + tira('0') + '<em>%</em></div><div class="barra"><span></span></div><p class="fase"></p></div><ol>' +
      E.map(function (e) { return '<li><b><span class="oc">' + e.n + ' %: </span>' + e.b + '</b><p>' + e.t + '</p></li>'; }).join('') + '</ol>';
    sec.querySelector('.m-content').appendChild(box);
    lis = [].slice.call(box.querySelectorAll('li')); rd = box.querySelectorAll('.num span'); ba = box.querySelector('.barra span'); fs = box.querySelector('.fase');
    W.addEventListener('scroll', mira, { passive: true }); W.addEventListener('resize', function () { if (mq.matches) { alto = rd[2].firstChild.offsetHeight || 58; mira(); pinta(); } });
  }
  function mira() {                                            // qué porcentaje toca según la altura de las etapas respecto al centro de la pantalla
    if (!mq.matches) return;
    var y = W.innerHeight * .52, r = lis.map(function (l) { return l.getBoundingClientRect().top; }), k = 0, i;
    for (i = 0; i < N; i++) if (r[i] <= y) k = i;
    var f = k < N - 1 ? Math.max(0, Math.min(1, (y - r[k]) / (r[k + 1] - r[k]))) : 0;
    meta = Math.round(E[k].n + (k < N - 1 ? (E[k + 1].n - E[k].n) * f : 0));
    if (k !== act) { act = k; lis.forEach(function (l, j) { l.classList.toggle('now', j === k); }); fs.textContent = fase(k); }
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
    ba.style.transform = 'scaleX(' + (v / 100).toFixed(4) + ')';
  }
  function pon() {
    if (mq.matches) { if (!box) monta(); sec.classList.add('con-cm'); alto = rd[2].firstChild.offsetHeight || 58; mira(); v = meta; pinta(); }
    else if (sec.classList.contains('con-cm')) { sec.classList.remove('con-cm'); W.dispatchEvent(new Event('resize')); }
  }
  pon(); if (mq.addEventListener) mq.addEventListener('change', pon); else if (mq.addListener) mq.addListener(pon);
})();
