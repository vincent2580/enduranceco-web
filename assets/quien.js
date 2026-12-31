/* Portada · «¿Quién eres?»: el perfil elegido se abre en su sitio y los otros se apartan (estilos en quien.css).
   La selección la sigue haciendo site.js; aquí se anima el paso desde donde estaba hasta su sitio nuevo. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.getElementById('para-quien'), root = sec && sec.querySelector('[data-qe]'); if (!root || !root.animate) return;
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  var cards = $$('.qe-card', root), pan = $$('.qe-panel', root), mq = W.matchMedia('(max-width: 760px)'), antes = null;
  var STILL = D.documentElement.classList.contains('still') || W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function elegido() { return root.querySelector('.qe-card[aria-selected="true"]'); }

  cards.forEach(function (c) { var f = D.createElement('span'); f.className = 'qe-fondo'; f.setAttribute('aria-hidden', 'true'); c.querySelector('.qe-front').prepend(f); });

  /* transición (Alejandro, 31 dic): el recuadro que se toca se tiñe y crece hasta ser la cabecera, con su icono y su nombre dentro;
     el que estaba abierto se recoge a la vez, y la oferta baja al final. Todo comparte duración y curva: nada llega tarde. */
  var DUR = 500, CURVA = 'cubic-bezier(.35, .05, .15, 1)', vivas = [];
  function caja(e) { var r = e.getBoundingClientRect(); return { x: r.left + W.scrollX, y: r.top + W.scrollY, w: r.width, h: r.height }; }
  function foto() {
    var v = pan.filter(function (x) { return !x.hidden; })[0], o = { h: root.offsetHeight, mb: parseFloat(getComputedStyle(root).marginBottom) || 0, r: caja(root), abierto: !!elegido(), p: v ? { n: v, c: caja(v) } : null };
    o.c = cards.map(function (c) { var f = c.querySelector('.qe-fondo'); return { f: caja(f), i: caja(c.querySelector('.qe-icon')), t: caja(c.querySelector('.qe-cap b')), col: getComputedStyle(f).backgroundColor, bl: +getComputedStyle(c.querySelector('.qe-bl')).opacity, on: c.getAttribute('aria-selected') === 'true' }; }); return o;
  }
  function an(e, k, o) { var x = e.animate(k, { duration: o && o.d || DUR, delay: o && o.r || 0, easing: o && o.e || CURVA, fill: o && o.f || 'backwards' }); vivas.push(x); return x; }
  function calma() { vivas.forEach(function (x) { x.cancel(); }); vivas = []; $$('.qe-eco', root).forEach(function (x) { x.remove(); }); }
  function eco(p) {                                                      // la oferta anterior se desvanece en su sitio en lugar de desaparecer de golpe
    var n = p.n.cloneNode(true), r = caja(root); n.hidden = false; n.removeAttribute('id'); n.removeAttribute('role'); n.setAttribute('aria-hidden', 'true'); n.inert = true; n.classList.add('qe-eco');
    n.style.cssText = 'grid-area:auto;left:' + (p.c.x - r.x) + 'px;top:' + (p.c.y - r.y) + 'px;width:' + p.c.w + 'px;height:' + p.c.h + 'px'; root.append(n); an(n, [{ opacity: 1 }, { opacity: 0 }], { d: 180, e: 'ease-out', f: 'both' }).onfinish = function () { n.remove(); };
  }
  function mueve(a) {
    if (STILL) return; calma(); W.__quieto = performance.now() + 900; var b = foto(), m = mq.matches, k = cards.indexOf(elegido()), pn = pan.filter(function (x) { return !x.hidden; })[0];
    cards.forEach(function (c, i) {
      var p = a.c[i], q = b.c[i], cambia = p.on !== q.on || a.abierto !== b.abierto, fo = c.querySelector('.qe-fondo'), ic = c.querySelector('.qe-icon'), cp = c.querySelector('.qe-cap'), s = q.i.w ? p.i.w / q.i.w : 1, az = c.querySelector('.qe-3d:not(.qe-bl)'), bl = c.querySelector('.qe-bl');
      an(fo, [{ left: p.f.x - q.f.x + 'px', top: p.f.y - q.f.y + 'px', width: p.f.w + 'px' }, { left: '0px', top: '0px', width: q.f.w + 'px' }]); an(fo, [{ height: p.f.h + 'px' }, { height: q.f.h + 'px' }], { d: a.abierto && cambia && q.on ? 260 : DUR });
      an(ic, [{ transformOrigin: '0 0', transform: 'translate(' + (p.i.x - q.i.x) + 'px,' + (p.i.y - q.i.y) + 'px) scale(' + s + ')' }, { transformOrigin: '0 0', transform: 'none' }]);
      if (p.on !== q.on) {                                               // el color cambia lo primero: es la señal de «elegido»
        an(fo, [{ backgroundColor: p.col }, { backgroundColor: q.col }], { d: 190, e: 'ease-out' }); an(bl, [{ opacity: p.bl }, { opacity: q.bl }], { d: 190, e: 'ease-out' }); an(az, [{ opacity: 1 - p.bl }, { opacity: 1 - q.bl }], { d: 190, e: 'ease-out' });
      } else if (a.abierto !== b.abierto) an(fo, [{ backgroundColor: p.col }, { backgroundColor: q.col }]);
      if (m) {                                                           // móvil: el nombre viaja con su fila y se aparta un instante mientras el icono cruza al otro lado
        an(cp, [{ translate: (p.t.x - q.t.x) + 'px ' + (p.t.y - q.t.y) + 'px' }, { translate: '0px 0px' }]); if (cambia && Math.abs(p.t.x - q.t.x) > 20) an(cp, [{ opacity: 1 }, { opacity: 0, offset: .16 }, { opacity: 0, offset: .4 }, { opacity: 1, offset: .75 }, { opacity: 1 }], { e: 'linear' });
      } else if (a.abierto !== b.abierto && (p.on || q.on)) {             // ordenador, al abrir o cerrar: mismo tamaño en los dos sitios, así que el nombre viaja
        an(cp, [{ translate: (p.t.x - q.t.x) + 'px ' + (p.t.y - q.t.y) + 'px' }, { translate: '0px 0px' }]);
      } else {                                                           // ordenador: va pegado al borde de su recuadro; al pasar de vertical a horizontal, aparece mientras se abre
        an(cp, [{ translate: (p.f.x - q.f.x) + 'px ' + (cambia ? p.f.y - q.f.y : p.t.y - q.t.y) + 'px' }, { translate: '0px 0px' }]); if (cambia) an(cp, [{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .8 }, { opacity: 1 }], { e: 'linear' });
      }
    });
    if (a.p && a.p.n !== pn) eco(a.p);
    if (pn && (!a.p || a.p.n !== pn)) {
      pn.getAnimations().forEach(function (x) { if (vivas.indexOf(x) < 0) x.cancel(); });
      an(pn, [{ clipPath: 'inset(0 -40px 100% -40px)' }, { clipPath: 'inset(0 -40px -70px -40px)' }], { d: 420, r: m ? 160 : 270 }); if (m) an(pn, [{ translate: '0px ' + (a.c[k].f.y - b.c[k].f.y) + 'px' }, { translate: '0px 0px' }]);
      $$('.offers > .offer, .ow-main, .ow-also', pn).forEach(function (o, n) { an(o, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { d: 320, r: (m ? 240 : 350) + n * 60, e: 'ease-out' }); });
    }
    var va = W.scrollY + W.innerHeight; if (Math.min(a.r.y + a.h, b.r.y + b.h) < va) an(root, [{ marginBottom: b.mb + a.h - b.h + 'px' }, { marginBottom: b.mb + 'px' }]);   // lo de debajo baja o sube al mismo ritmo
  }
  function coloca() { var c = elegido(); if (c) sec.setAttribute('data-q', c.getAttribute('data-k')); else sec.removeAttribute('data-q'); }
  function cierra() { cards.forEach(function (c, i) { c.setAttribute('aria-selected', 'false'); c.classList.remove('on'); c.tabIndex = i ? -1 : 0; }); pan.forEach(function (p) { p.hidden = true; }); root.removeAttribute('data-chosen'); }
  function cambia(f) { var a = foto(); f(); coloca(); mueve(a); W.dispatchEvent(new Event('r3:layout')); }
  function alaVista(c) { var t = c.getBoundingClientRect().top; if (t < 76 || t > W.innerHeight * .6) W.scrollTo({ top: W.scrollY + t - 96, behavior: STILL ? 'auto' : 'smooth' }); }
  function destino(c) { var y = 0, e = c; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }

  root.addEventListener('click', function (e) {                          // antes de que site.js cambie la selección: se apunta dónde está cada cosa
    var c = e.target.closest('.qe-card'); if (!c) return; if (c.getAttribute('aria-selected') === 'true') { e.stopPropagation(); cambia(cierra); return; } antes = foto();
  }, true);
  root.addEventListener('keydown', function (e) { if (!e.target.closest('.qe-card')) return; if (e.key === 'Escape' && elegido()) cambia(cierra); else antes = foto(); }, true);
  function luego(e) {
    if (!antes || !e.target.closest('.qe-card')) return; var a = antes, k = sec.getAttribute('data-q'); antes = null; coloca(); if (k === sec.getAttribute('data-q')) return;
    var c = elegido(), t = destino(c) - W.scrollY; mueve(a); if (t < 76 || t > W.innerHeight * .6) W.scrollTo({ top: destino(c) - 96, behavior: STILL ? 'auto' : 'smooth' });
  }
  root.addEventListener('click', luego); root.addEventListener('keydown', luego);

  pan.forEach(function (p) {
    var x = D.createElement('button'); x.type = 'button'; x.className = 'qv-x'; x.textContent = 'Volver a elegir'; x.onclick = function () { var c = elegido(); cambia(cierra); if (c) { alaVista(c); c.focus({ preventScroll: true }); } }; p.querySelector('.qe-ph').append(x);
    var O = $$('.offers > .offer', p); if (O[0]) O[0].classList.add('ve');  // en el móvil cada servicio se despliega al tocarlo
    O.forEach(function (o) { o.addEventListener('click', function (e) { if (!mq.matches || o.classList.contains('ve') && e.target.closest('.link')) return; e.preventDefault(); var y = o.classList.contains('ve'); O.forEach(function (z) { z.classList.remove('ve'); }); if (!y) o.classList.add('ve'); }); });
  });
})();
