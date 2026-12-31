/* Diseño de móvil (hasta 700 px): piezas que se abren, se deslizan o se cambian con un toque. Estilos en movil.css.
   Las franjas con diseño propio llevan data-fx en la página; en pantallas anchas no se toca nada. */
(function () {
  'use strict';
  var W = window, D = document, mq = W.matchMedia('(max-width: 700px)');
  function $(s, r) { return (r || D).querySelector(s); } function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(t, c, h) { var e = D.createElement(t); e.className = c; if (h) e.innerHTML = h; if (t === 'button') e.type = 'button'; return e; }
  function hx(e) { return e ? e.innerHTML : ''; }

  /* pestañas: N nombres, f(i) al elegir */
  function tabs(N, f) {
    var t = el('div', 'fj fj-tabs', N.map(function (n) { return '<button type="button" role="tab">' + n + '</button>'; }).join('')), b = $$('button', t); t.setAttribute('role', 'tablist');
    t.ir = function (i) { b.forEach(function (x, k) { x.setAttribute('aria-selected', k === i); }); f(i); }; b.forEach(function (x, i) { x.onclick = function () { t.ir(i); }; }); return t;
  }
  /* lista que se abre: R = [{ i: icono, t: título, s: subtítulo, x: contenido }] */
  function lista(R, primera) {
    var d = el('div', 'fj fj-lis');
    R.forEach(function (r, i) {
      var w = el('div', 'it'), b = el('button', 'cab', (r.i ? '<span class="ic">' + r.i + '</span>' : '') + '<span class="tt"><b>' + r.t + '</b></span>');
      function abre(y) { w.classList.toggle('abre', y); b.setAttribute('aria-expanded', y); } w._a = abre; abre(!!primera && !i);
      b.onclick = function () { var y = !w.classList.contains('abre'); $$('.it', d).forEach(function (o) { o._a(false); }); abre(y); }; w.append(b, el('div', 'cu', r.x)); d.append(w);
    }); return d;
  }
  /* fila que se desliza, con rayitas que dicen por dónde vas; k = fichas, f(i) al cambiar */
  function desliza(c, k, f) {
    if (!c) return; k = k || [].slice.call(c.children); c.classList.add('fj-desliza'); var p = el('div', 'fj fj-pts', k.map(function () { return '<i></i>'; }).join('')), q = 0, a = -1; p.setAttribute('aria-hidden', 'true'); c.after(p);
    function ve() { q = 0; if (!mq.matches) return; var x = c.scrollLeft, m = 0; k.forEach(function (e, i) { if (e.offsetLeft - k[0].offsetLeft - e.offsetWidth * .5 <= x) m = i; }); if (x > 6 && x > c.scrollWidth - c.clientWidth - 6) m = k.length - 1; if (m === a) return; a = m; [].forEach.call(p.children, function (d, i) { d.classList.toggle('on', i === m); }); if (f) f(m); }
    c.addEventListener('scroll', function () { if (!q) q = requestAnimationFrame(ve); }, { passive: true }); ve();
  }

  function monta() {
    $$('[data-fx] .lead.corta').forEach(function (l) { var b = el('button', 'fj fj-mas', 'Leer más'); b.setAttribute('aria-expanded', 'false'); b.onclick = function () { var c = l.classList.toggle('corta'); b.textContent = c ? 'Leer más' : 'Leer menos'; b.setAttribute('aria-expanded', !c); }; l.after(b); });

    /* portada */
    var cm = $('#metodo .cm ol'); if (cm) { var cl = $$('li', cm); desliza(cm, cl, function (m) { cl.forEach(function (l, i) { l.classList.add('visto'); l.classList.toggle('sel', i === m); }); }); }
    var qf = $('.qs-foot[data-fx]'); if (qf) desliza(qf, [$('.motto', qf)].concat($$('.thought', qf)));
    var qc = $$('#quienes[data-fx] .qs-card'); function quien(i) { qc.forEach(function (c, k) { c.classList.toggle('ve', k === i); $('.qs-ph', c).setAttribute('aria-pressed', k === i); }); }
    qc.forEach(function (c, i) { var f = $('.qs-ph', c); f.tabIndex = 0; f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ver a ' + $('h3', c).textContent); f.onclick = function () { quien(i); }; f.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); quien(i); } }; }); if (qc.length) quien(0);

    /* Servicios */
    desliza($('.tal-foto[data-fx] .stat-row')); desliza($('#como-empezamos[data-fx] .fx-gl'));
    var dl = $$('#dolor[data-fx] .fx-pc'); dl.forEach(function (c) { var b = $('.fx-pc-b', c); b.classList.add('cruz'); b.addEventListener('click', function () { if (!mq.matches) return; var y = !c.classList.contains('abre'); dl.forEach(function (o) { o.classList.remove('abre'); }); c.classList.toggle('abre', y); }); });
    $$('.fx-fmt[data-fx]').forEach(function (s) {
      var P = [$('.fx2-pain', s), $$('.fx2-col', s)[0], $('.fx2-col--get', s)], N = ['¿Te pasa esto?', $('.fx-h', P[1]).textContent, 'Te llevas'];
      P.forEach(function (p, i) { p.classList.add('fj-p'); var a = el('button', 'fj fj-ac', N[i]); a.setAttribute('aria-expanded', 'false'); a.onclick = function () { var y = a.getAttribute('aria-expanded') !== 'true'; P.forEach(function (o, k) { o.classList.toggle('ve', y && k === i); }); $$('.fj-ac', s).forEach(function (o) { o.setAttribute('aria-expanded', y && o === a); }); }; p.before(a); });
      var by = $('.fx2-body', s); if (by) $('.fx-h', P[1]).after(el('p', 'fj fj-by', hx(by)));
      s._b = $('.fx-svc-btn', s); s._c = s._b.parentNode;
    });

    /* CRM */
    ['#versiones', '#perfiles'].forEach(function (q) {
      var c = $(q + '[data-fx] .car3d'); if (!c) return; var I = $$('.car-it', c), P = $$('.car-det .bw-lead', c), tx = el('div', 'fj fj-cartx'); $('.car-nav', c).after(tx);
      function pt() { var k = Math.max(0, I.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; })); tx.innerHTML = '<b>' + hx($('.car-name small', I[k])) + '</b><p>' + hx(P[k]) + '</p>'; } pt(); new MutationObserver(pt).observe($('.car-nav', c), { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
    });
    var vc = $('#consigue[data-fx] .verbs5'); if (vc) vc.after(lista($$('.verb5', vc).map(function (v) { return { i: hx($('.v5-ico', v)), t: hx($('h3', v)), x: '<p>' + hx($('p', v)) + '</p>' }; }), true));
    var ch = $('#cambia[data-fx] .ch'); if (ch) { var cc = $$('.ch-col', ch), tc = tabs(['Sin un sistema', 'Con tu CRM'], function (i) { cc.forEach(function (c, k) { c.classList.toggle('ve', k === i); }); W.dispatchEvent(new Event('resize')); }); ch.before(tc); tc.ir(1); }

    /* Contacto */
    var ct = $('.mist[data-fx] .contact'); if (ct) { var nx = $('.next', ct), ex = el('div', 'fj fj-ext'); ex.append(lista([{ t: 'Qué pasa después', x: '<ol class="next">' + hx(nx) + '</ol>' }])); ct.after(ex); }
    var pg = $('#proximamente[data-fx] .px-grid'); if (pg) { var pc = $$('.px-card', pg), pt = tabs(['Curso', 'Ebook'], function (i) { pc.forEach(function (c, k) { c.classList.toggle('ve', k === i); }); }); pg.before(pt); pt.ir(0); }
  }

  var hecho = false;
  function mira() {
    if (mq.matches && !hecho) { hecho = true; monta(); }
    if (hecho) $$('.fx-fmt[data-fx]').forEach(function (s) { (mq.matches ? $('.fx2', s) : s._c).append(s._b); });       // el botón de cada servicio baja al final en el móvil
  }
  mira(); if (mq.addEventListener) mq.addEventListener('change', mira); else mq.addListener(mira);
})();
