/* Portada · «¿Quién eres?»: al elegir, los otros dos se apartan (estilos en quien.css). La selección la sigue haciendo site.js; aquí se mueve todo desde donde estaba hasta su sitio nuevo. */
(function () {
  'use strict';
  var W = window, D = document, sec = D.getElementById('para-quien'), root = sec && sec.querySelector('[data-qe]'); if (!root || !root.animate) return;
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  var cards = $$('.qe-card', root), K = cards.map(function (c) { return c.getAttribute('data-k'); }), pan = $$('.qe-panel', root), mq = W.matchMedia('(max-width: 760px)');
  var STILL = D.documentElement.classList.contains('still') || W.matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.22, .8, .24, 1)', antes = null;

  function caja(e) { var r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + W.scrollY, w: r.width, h: r.height }; }
  function foto() { return { h: root.offsetHeight, c: cards.map(function (c) { return { i: caja(c.querySelector('.qe-icon')), t: caja(c.querySelector('.qe-cap')), f: caja(c) }; }) }; }
  function mueve(a) {                                                    // cada icono viaja (y crece o encoge) de donde estaba a donde queda; el nombre llega detrás
    if (STILL || !a) return; var b = foto(), v = sec.getAttribute('data-qv'), k = K.indexOf(sec.getAttribute('data-q'));
    cards.forEach(function (c, i) {
      var p = a.c[i], q = b.c[i], ic = c.querySelector('.qe-icon'), dx = p.i.x - q.i.x, dy = p.i.y - q.i.y, s = q.i.w ? p.i.w / q.i.w : 1, o = { duration: 620, easing: EASE, delay: i === k || k < 0 ? 0 : 40 };
      o.fill = 'backwards'; ic.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')' }, { transform: 'none' }], o);
      c.querySelector('.qe-cap').animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 620, easing: 'ease-out' });
      if (Math.abs(p.f.w - q.f.w) > 4 || Math.abs(p.f.x - q.f.x) > 4) { var fr = c.querySelector('.qe-front'), bg = getComputedStyle(fr).backgroundColor; fr.animate([{ backgroundColor: 'transparent', borderColor: 'transparent' }, { backgroundColor: 'transparent', borderColor: 'transparent', offset: .5 }, {}], { duration: 620 }); }
    });
    var pn = pan.filter(function (x) { return !x.hidden; })[0];
    if (pn && k >= 0) { var de = v === 'a' ? 'inset(0 50% 0 50% round 18px)' : v === 'b' && !mq.matches ? 'inset(0 100% 0 0 round 18px)' : 'inset(0 0 100% 0 round 18px)'; pn.animate([{ clipPath: de, opacity: .2 }, { clipPath: 'inset(-40px -40px -60px -40px round 18px)', opacity: 1 }], { duration: 600, delay: 40, easing: EASE, fill: 'backwards' }); }
    root.animate([{ height: a.h + 'px' }, { height: b.h + 'px' }], { duration: 560, easing: EASE });
  }
  function coloca() {                                                    // tras elegir: quién va en el centro y quién a cada lado
    var b = root.querySelector('.qe-card[aria-selected="true"]'), k = b ? cards.indexOf(b) : -1; if (k < 0) sec.removeAttribute('data-q'); else sec.setAttribute('data-q', K[k]);
    cards.forEach(function (c, i) { c.style.order = k >= 0 && sec.getAttribute('data-qv') === 'a' ? (i - k + 4) % 3 : ''; });
  }
  function cierra() { cards.forEach(function (c, i) { c.setAttribute('aria-selected', 'false'); c.classList.remove('on'); c.tabIndex = i ? -1 : 0; }); pan.forEach(function (p) { p.hidden = true; }); root.removeAttribute('data-chosen'); }
  function cambia(f) { var a = foto(); f(); coloca(); mueve(a); W.dispatchEvent(new Event('r3:layout')); }
  function alaVista() { var c = root.querySelector('.qe-card[aria-selected="true"]') || cards[0], t = c.getBoundingClientRect().top; if (t < 76 || t > W.innerHeight * .6) W.scrollTo({ top: W.scrollY + t - 96, behavior: STILL ? 'auto' : 'smooth' }); }

  root.addEventListener('click', function (e) {                          // antes de que site.js cambie la selección: se apunta dónde está cada cosa
    var c = e.target.closest('.qe-card'); if (!c || !sec.hasAttribute('data-qv')) return;
    if (c.getAttribute('aria-selected') === 'true') { e.stopPropagation(); cambia(cierra); return; } antes = foto();
  }, true);
  root.addEventListener('keydown', function (e) { if (e.target.closest('.qe-card') && sec.hasAttribute('data-qv')) { if (e.key === 'Escape' && sec.hasAttribute('data-q')) cambia(cierra); else antes = foto(); } }, true);
  function luego(e) { if (!antes || !e.target.closest('.qe-card')) return; var a = antes, k = sec.getAttribute('data-q'); antes = null; coloca(); if (k === sec.getAttribute('data-q')) return; mueve(a); alaVista(); }
  root.addEventListener('click', luego); root.addEventListener('keydown', luego);

  pan.forEach(function (p) {
    var x = D.createElement('button'); x.type = 'button'; x.className = 'qv-x'; x.textContent = 'Volver a elegir'; x.onclick = function () { var c = root.querySelector('.qe-card[aria-selected="true"]'); cambia(cierra); alaVista(); if (c) c.focus({ preventScroll: true }); }; p.querySelector('.qe-ph').append(x);
    var O = $$('.offers > .offer', p); if (O.length < 2) return; O[0].classList.add('ve');
    var t = D.createElement('div'); t.className = 'qv-t'; O.forEach(function (o, i) { var b = D.createElement('button'); b.type = 'button'; b.textContent = o.querySelector('b').textContent; b.setAttribute('aria-pressed', !i); b.onclick = function () { O.forEach(function (y, k) { y.classList.toggle('ve', k === i); t.children[k].setAttribute('aria-pressed', k === i); }); }; t.append(b); }); p.querySelector('.offers').before(t);
    O.forEach(function (o) { o.addEventListener('click', function (e) { if (sec.getAttribute('data-qv') !== 'c' || !mq.matches || o.classList.contains('ve') && e.target.closest('.link')) return; e.preventDefault(); var y = o.classList.contains('ve'); O.forEach(function (z) { z.classList.remove('ve'); }); if (!y) o.classList.add('ve'); }); });
  });

  /* ---- solo para comparar en la vista previa: ?q=0|a|b|c */
  var v = (/[?&]q=([0abc])/.exec(location.search) || [])[1] || 'a', bar = D.createElement('div'), N = { 0: 'Ahora', a: 'A<em> · Al centro</em>', b: 'B<em> · Al margen</em>', c: 'C<em> · En su sitio</em>' };
  bar.className = 'qv-bar'; bar.innerHTML = '<span>Versión</span>' + ['0', 'a', 'b', 'c'].map(function (k) { return '<button type="button" data-v="' + k + '">' + N[k] + '</button>'; }).join(''); root.before(bar);
  function pon(k) { if (k === '0') sec.removeAttribute('data-qv'); else sec.setAttribute('data-qv', k); $$('button', bar).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === k); }); }
  $$('button', bar).forEach(function (b) { b.onclick = function () { var a = foto(); cierra(); pon(b.dataset.v); coloca(); mueve(a); var u = new URL(location.href); u.searchParams.set('q', b.dataset.v); history.replaceState(null, '', u.href); }; }); pon(v);
})();
