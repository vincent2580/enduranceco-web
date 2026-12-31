/* Portada · «¿Quién eres?»: el perfil elegido se abre en su sitio y los otros se apartan (estilos en quien.css).
   La selección la sigue haciendo site.js; aquí cada recuadro se mueve de una pieza, icono incluido, desde donde estaba hasta su sitio nuevo. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.getElementById('para-quien'), root = sec && sec.querySelector('[data-qe]'); if (!root || !root.animate) return;
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  var cards = $$('.qe-card', root), pan = $$('.qe-panel', root), mq = W.matchMedia('(max-width: 760px)'), antes = null;
  var STILL = D.documentElement.classList.contains('still') || W.matchMedia('(prefers-reduced-motion: reduce)').matches, T = { duration: 280, easing: 'cubic-bezier(.2, .75, .25, 1)' };
  function elegido() { return root.querySelector('.qe-card[aria-selected="true"]'); }

  function caja(e) { var r = e.getBoundingClientRect(); return { x: r.left, y: r.top + W.scrollY, w: r.width, h: r.height }; }
  function foto() { return { h: root.offsetHeight, c: cards.map(function (c) { return caja(c.querySelector('.qe-front')); }) }; }
  function mueve(a) {                                                    // cada recuadro se mueve de una pieza, con su icono y su nombre ya colocados dentro
    if (STILL) return; var b = foto(), k = cards.indexOf(elegido()), pn = pan.filter(function (x) { return !x.hidden; })[0], m = mq.matches;
    cards.forEach(function (c, i) {
      var p = a.c[i], q = b.c[i], dx = m ? 0 : p.x + p.w / 2 - q.x - q.w / 2, dy = m ? p.y - q.y : 0;
      if (i === k) { dx = Math.max(-46, Math.min(46, dx)); if (pn && !m) pn.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: 'none' }], T); }
      if (Math.abs(dx) > .5 || Math.abs(dy) > .5) c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], T);
      if (i === k) c.querySelector('.qe-icon').animate([{ transform: 'scale(.82)' }, { transform: 'none' }], T);
    });
    if (pn) { pn.getAnimations().forEach(function (x) { if (x.effect.getKeyframes().some(function (f) { return f.opacity === '0'; })) x.cancel(); }); pn.animate([{ clipPath: 'inset(0 -40px 100% -40px)' }, { clipPath: 'inset(0 -40px -70px -40px)' }], T); if (m && k >= 0) { var d = a.c[k].y - b.c[k].y; pn.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], T); } }
    root.animate([{ height: a.h + 'px' }, { height: b.h + 'px' }], T);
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

  /* ---- solo para comparar en la vista previa: ?d=1|2|3&c=color */
  var u = new URL(location.href), d = u.searchParams.get('d'), k = u.searchParams.get('c'), ND = { 1: 'Cabecera de color', 2: 'Bloque entero', 3: 'Icono grande' }, NC = { bruma: ['Bruma', '#E6F7FE'], celeste: ['Celeste', '#C7EDFD'], cian: ['Cian', '#3FD0FF'], degradado: ['Degradado', 'linear-gradient(100deg,#E6F7FE,#3FD0FF)'] };
  if (!ND[d]) d = '1'; if (!NC[k]) k = 'celeste';
  var bar = D.createElement('div'); bar.className = 'qv-bar'; bar.innerHTML = '<div><span>Diseño</span>' + Object.keys(ND).map(function (n) { return '<button type="button" data-d="' + n + '" aria-label="' + n + ', ' + ND[n] + '">' + n + '<em>' + ND[n] + '</em></button>'; }).join('') + '</div><div><span>Color</span>' + Object.keys(NC).map(function (n) { return '<button type="button" data-c="' + n + '"><i style="background:' + NC[n][1] + '"></i>' + NC[n][0] + '</button>'; }).join('') + '</div>'; root.before(bar);
  function pon() { sec.setAttribute('data-qd', d); sec.setAttribute('data-qc', k); $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.d === d || b.dataset.c === k); }); }
  bar.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.d) d = b.dataset.d; else k = b.dataset.c; if (!elegido()) cards[0].click(); pon(); u.searchParams.delete('q'); u.searchParams.set('d', d); u.searchParams.set('c', k); history.replaceState(null, '', u.href); }; pon();
})();
