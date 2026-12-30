/* Portada · «De 0 a 100» en el móvil: cuatro diseños para comparar con ?cien=a|b|c|d (sin parámetro, el de siempre).
   Los textos salen de la lista de la página. Nada se redibuja al bajar: solo cambia la etapa activa. */
(function () {
  'use strict';
  var W = window, D = document, q = (/[?&]cien=([a-e])\b/.exec(location.search) || [])[1]; if (!q || !W.matchMedia('(max-width: 860px)').matches) return;
  var sec = D.querySelector('[data-metodo]'); if (!sec) return;
  var sel = D.createElement('nav'); sel.className = 'cm-sel'; sel.setAttribute('aria-label', 'Diseños para comparar');
  sel.innerHTML = ['a', 'b', 'c', 'd', 'e'].map(function (k) { return '<a href="?cien=' + k + '#metodo"' + (k === q ? ' aria-current="true"' : '') + '>' + (k === 'e' ? 'Actual' : k.toUpperCase()) + '</a>'; }).join(''); D.body.appendChild(sel);
  if (q === 'e') return;
  var E = [].map.call(sec.querySelectorAll('.mj li'), function (li) { return { n: li.querySelector('.dot').textContent.trim(), b: li.querySelector('b').textContent, t: li.querySelector('p').textContent }; });
  var F = [['Presentación', 0], ['Servicio', 3], ['Cierre', 6]], N = E.length;
  function fase(i) { return i === N - 1 ? -1 : i >= 6 ? 2 : i >= 3 ? 1 : 0; }
  sec.classList.add('con-cm'); var net = sec.querySelector('[data-mnet]'); if (net) net.removeAttribute('data-mnet');   // sin lienzo: metodo-fondo.js no arranca
  var box = D.createElement('div'); box.className = 'cm cm-' + q; sec.querySelector('.m-content').appendChild(box);
  function alCentro(lis, fn, linea) {                          // avisa de la última etapa que ha pasado de la línea (en % de la pantalla)
    var act = -1, pend = false; function mira() { pend = false; var y = W.innerHeight * linea, k = -1; lis.forEach(function (li, i) { if (li.getBoundingClientRect().top <= y) k = i; }); if (k !== act) { act = k; fn(k); } }
    W.addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(mira); } }, { passive: true }); W.addEventListener('resize', mira); mira();
  }
  var $$ = function (s) { return [].slice.call(box.querySelectorAll(s)); };

  if (q === 'a') {
    box.innerHTML = '<svg aria-hidden="true"><path class="r0"/><path class="r1"/></svg><div class="nave" aria-hidden="true"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="22" fill="#0B1220"/><path d="M9 31h29l-4.5 7H14z" fill="#3FD0FF"/><path d="M22 7v21H11C16 22 19 15 22 7z" fill="#fff"/><path d="M25 11c6 4 9 10 10 17H25z" fill="#fff"/></svg></div><ol>' + E.map(function (e, i) {
      var f = F.filter(function (z) { return z[1] === i; })[0]; return (f ? '<li class="tr"><p class="tramo">' + f[0] + '</p></li>' : '') + '<li data-e><i>' + e.n + '</i><b>' + e.b + '</b><p class="t">' + e.t + '</p></li>'; }).join('') + '</ol>';
    var lis = $$('li[data-e]'), r0 = box.querySelector('.r0'), r1 = box.querySelector('.r1'), nave = box.querySelector('.nave'), PT = [], LG = [], act = 0, RUTA = W.CSS && CSS.supports('offset-path', 'path("M0 0V1")');
    var X = [30, 74, 40, 78, 30, 70, 34, 76, 46];
    var coloca = function () {
      var o = box.getBoundingClientRect(); PT = lis.map(function (li, i) { li.firstChild.style.left = X[i] + 'px'; return [X[i], li.getBoundingClientRect().top - o.top + 17]; });
      var d = 'M' + PT[0][0] + ' ' + (PT[0][1] - 42) + 'V' + PT[0][1], g = 'http://www.w3.org/2000/svg', p = D.createElementNS(g, 'path'); LG = [42];
      for (var i = 1; i < N; i++) { var a = PT[i - 1], b = PT[i], m = (b[1] - a[1]) * .5; d += 'C' + a[0] + ' ' + (a[1] + m) + ' ' + b[0] + ' ' + (b[1] - m) + ' ' + b[0] + ' ' + b[1]; p.setAttribute('d', d); LG.push(p.getTotalLength()); }
      r0.setAttribute('d', d); r1.setAttribute('d', d); r1.style.strokeDasharray = LG[N - 1] + ' ' + LG[N - 1]; nave.style.offsetPath = 'path("' + d + '")'; nave.style.offsetRotate = '0deg'; va(act);
    };
    var va = function (k) { act = Math.max(0, k); var l = LG[act] - 38;   // el barco se queda justo antes del número, sin taparlo
      r1.style.strokeDashoffset = LG[N - 1] - l; if (RUTA) nave.style.offsetDistance = l + 'px'; else { var u = r0.getPointAtLength(l); nave.style.transform = 'translate(' + (u.x - 23) + 'px,' + (u.y - 23) + 'px)'; } lis.forEach(function (li, i) { li.classList.toggle('on', i <= act); }); };
    coloca(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(coloca); W.addEventListener('resize', coloca); alCentro(lis, va, .55);
  }
  if (q === 'b') {
    var A = [16, 29, 54], B = [63, 208, 255];
    box.innerHTML = '<ol>' + E.map(function (e, i) { var k = Math.pow(i / (N - 1), 1.25), c = A.map(function (a, j) { return Math.round(a + (B[j] - a) * k); }); return '<li style="--i:' + i + ';--f:rgb(' + c + ');--c:' + (i >= 6 ? '#0B1220' : '#fff') + '"><div><i>' + e.n + '</i><b>' + e.b + '</b></div><p class="t">' + e.t + '</p>' + (fase(i) < 0 ? '' : '<p class="tm">' + F[fase(i)][0] + '</p>') + '</li>'; }).join('') + '</ol>';
  }
  if (q === 'c') {
    var tira = '<u></u>' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<u>' + n + '</u>'; }).join('');
    box.innerHTML = '<div class="marca" aria-hidden="true"><div class="num"><span>' + tira + '</span><span>' + tira + '</span><span>' + tira + '</span></div><div class="barra"><span></span></div><p class="fase"></p></div><ol>' + E.map(function (e) { return '<li><b>' + e.b + '</b><p class="t">' + e.t + '</p></li>'; }).join('') + '</ol>';
    var li2 = $$('li'), rd = $$('.num span'), fs = box.querySelector('.fase'), ba = box.querySelector('.barra');
    alCentro(li2, function (k) { k = Math.max(0, k); var s = ('  ' + E[k].n).slice(-3); rd.forEach(function (r, i) { r.style.transform = 'translateY(' + (s[i] === ' ' ? 0 : -(+s[i] + 1) * 64) + 'px)'; }); ba.style.setProperty('--k', +E[k].n / 100); fs.textContent = fase(k) < 0 ? '' : F[fase(k)][0]; li2.forEach(function (l, i) { l.classList.toggle('now', i === k); }); }, .52);
  }
  if (q === 'd') {
    box.innerHTML = '<div class="fases">' + F.map(function (f) { return '<button type="button" data-ir="' + f[1] + '">' + f[0] + '</button>'; }).join('') + '</div><ol tabindex="0" aria-label="Etapas de una venta, de 0 a 100">' + E.map(function (e) { return '<li><s></s><i>' + e.n + '</i><b>' + e.b + '</b><p class="t">' + e.t + '</p></li>'; }).join('') + '</ol><div class="pie"><button type="button" data-paso="-1">Anterior</button><button type="button" data-paso="1">Siguiente</button></div>';
    var ol = box.querySelector('ol'), l3 = $$('li'), tb = $$('.fases button'), pi = $$('.pie button'), cur = -1, pd = false;
    var wc = D.querySelector('#metodo .m-content'), mg = parseFloat(getComputedStyle(wc).paddingLeft) || 18; box.style.setProperty('--mg', mg + 'px');
    var ir = function (i) { ol.scrollTo({ left: l3[i].offsetLeft - l3[0].offsetLeft, behavior: 'smooth' }); };
    var ve = function () { pd = false; var x = ol.scrollLeft, k = 0, fin = x >= ol.scrollWidth - ol.clientWidth - 4; l3.forEach(function (l, i) { if (l.offsetLeft - l3[0].offsetLeft - l.offsetWidth * .5 <= x) k = i; }); if (fin) k = N - 1; if (k === cur) return; cur = k;
      l3.forEach(function (l, i) { l.classList.toggle('on', i <= k); l.classList.toggle('pas', i < k); l.classList.toggle('now', i === k); }); tb.forEach(function (b, i) { b.setAttribute('aria-pressed', i === fase(k)); }); pi[0].disabled = k === 0; pi[1].disabled = k === N - 1; };
    ol.addEventListener('scroll', function () { if (!pd) { pd = true; requestAnimationFrame(ve); } }, { passive: true }); tb.forEach(function (b) { b.onclick = function () { ir(+b.dataset.ir); }; }); pi.forEach(function (b) { b.onclick = function () { ir(Math.max(0, Math.min(N - 1, cur + +b.dataset.paso))); }; }); ve();
  }
})();
