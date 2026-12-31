/* Diseños de móvil franja por franja, para comparar en la vista previa. El código (?f=aab…) guarda la elección de cada franja: 0 = la de ahora, a, b */
(function () {
  'use strict';
  var W = window, D = document; if (!W.matchMedia('(max-width: 700px)').matches) return;
  function $(s, r) { return (r || D).querySelector(s); } function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(t, c, h) { var e = D.createElement(t); e.className = c; if (h) e.innerHTML = h; return e; }
  var serv = !!$('#dolor');
  // [nombre, selector, nombre de A, nombre de B, recomendada]
  var F = serv ? [
    ['Cabecera', '#inicio', 'Compacta', 'Retrato arriba', 'b'], ['¿Qué le pasa a tu equipo?', '#dolor', 'Lista que se abre', 'Fichas que se deslizan', 'a'], ['Así empezamos', '#como-empezamos', 'Cuadrícula y flecha', 'Pasos que se deslizan', 'b'],
    ['Charla, taller y consultoría', '.fx-fmt', 'Una pestaña para cada una', 'Las tres, con apartados plegados', 'a'], ['IA integrada', '#formatos', 'Portátil y móvil juntos', 'Móvil asomado', 'a'], ['Contacto y pie', '.cta-band, .foot', 'Pie compacto', 'Pie plegado', 'a']
  ] : [
    ['Inicio', '#inicio', 'Al grano', 'Barco protagonista', 'b'], ['¿Qué hacemos?', '#servicios', 'Lista', 'Mosaico', 'b'], ['De 0 a 100', '#metodo', 'Se desliza', 'Cuadrícula', 'b'], ['Tu forma de vender', '#crm', 'Portátil y móvil juntos', 'Móvil asomado', 'a'],
    ['De la primera señal', '#como', 'Lista', 'Ruta de cinco pasos', 'b'], ['¿Quién eres?', '#para-quien', 'Filas', '', '0'], ['Quiénes somos', '#quienes', 'Los dos a la vez', 'Fichas que se deslizan', 'a'], ['Frases', '.qs-foot', 'Se deslizan', 'Todas a la vista', 'a'], ['Contacto y pie', '.cta-band, .foot', 'Pie compacto', 'Pie plegado', 'a']
  ];
  var cod = (/[?&]f=([0ab]+)/.exec(location.search) || [])[1] || F.map(function (f) { return f[4]; }).join(''), V = F.map(function (f, i) { return cod[i] || f[4]; });
  F.forEach(function (f) { f.els = $$(f[1]); });
  /* ---- piezas */
  $$('main .lead').forEach(function (l) { if (l.textContent.length < 95 || l.closest('.cta-band')) return; l.classList.add('corta'); var b = el('button', 'fj fj-mas', 'Leer más'); b.type = 'button'; b.onclick = function () { b.textContent = l.classList.toggle('corta') ? 'Leer más' : 'Leer menos'; }; l.after(b); });
  function puntos(c, on) { if (c._p) c._p.remove(); c._p = null; if (!on) return; var p = el('div', 'fj fj-pts'); p.setAttribute('aria-hidden', 'true'); var k = [].filter.call(c.children, function (x) { return x.offsetWidth; }); if (getComputedStyle($('.thoughts', c) || c).display === 'contents' && $('.thoughts', c)) k = [$('.motto', c)].concat($$('.thought', c)); p.innerHTML = k.map(function () { return '<i></i>'; }).join(''); c.after(p); c._p = p;
    c._k = k; c._v = function () { var m = 0, x = c.scrollLeft, fin = x > c.scrollWidth - c.clientWidth - 6; k.forEach(function (e, i) { if (e.offsetLeft - k[0].offsetLeft - e.offsetWidth * .5 <= x) m = i; }); if (fin) m = k.length - 1; [].forEach.call(p.children, function (d, i) { d.classList.toggle('on', i === m); }); if (c._sel) c._sel(m); };
    if (!c._l) { c._l = 1; var q = 0; c.addEventListener('scroll', function () { if (!q) { q = 1; requestAnimationFrame(function () { q = 0; if (c._p) c._v(); }); } }, { passive: true }); } c._v(); }
  function desliza(c, on) { if (!c) return; c.classList.toggle('fj-desliza', on); if (!on) c.scrollLeft = 0; puntos(c, on); }
  function elige(bs, i) { bs.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); }); }
  /* ---- montaje, una vez */
  var S = {};
  if (!serv) {
    var cm = $('#metodo .cm ol'), cl = cm ? $$('li', cm) : [], pan = el('div', 'fj fj-panel'); pan.setAttribute('aria-live', 'polite'); if (cm) $('#metodo .cm').append(pan);
    S.cien = function (k) { cl.forEach(function (l, i) { l.classList.add('visto'); l.classList.toggle('sel', i === k); }); pan.innerHTML = cl[k] ? $('.tx', cl[k]).innerHTML : ''; }; if (cm) cm._sel = function (m) { S.cien(m); };
    cl.forEach(function (l, i) { l.addEventListener('click', function () { if (V[2] === 'b') S.cien(i); }); });
    var vb = $$('#como .verb5'), ru = el('div', 'fj fj-ruta'); ru.setAttribute('role', 'tablist'); ru.innerHTML = vb.map(function (v, i) { return '<button type="button" role="tab" aria-label="' + $('h3', v).textContent + '">' + (i + 1) + '</button>'; }).join(''); $('#como .verbs5').before(ru); var rb = $$('button', ru);
    S.ruta = function (i) { elige(rb, i); vb.forEach(function (v, k) { v.classList.toggle('ve', k === i); }); }; rb.forEach(function (b, i) { b.onclick = function () { S.ruta(i); }; }); S.ruta(0);
    var qc = $$('#quienes .qs-card'); S.quien = function (i) { qc.forEach(function (c, k) { c.classList.toggle('ve', k === i); }); }; qc.forEach(function (c, i) { $('.qs-ph', c).addEventListener('click', function () { if (V[6] === 'a') S.quien(i); }); }); S.quien(0);
  } else {
    $$('#dolor .fx-pc').forEach(function (c) { $('.fx-pc-b', c).classList.add('cruz'); $('.fx-pc-b', c).addEventListener('click', function () { if (V[1] !== 'a') return; var y = c.classList.contains('abre'); $$('#dolor .abre').forEach(function (o) { o.classList.remove('abre'); }); if (!y) c.classList.add('abre'); }); });
    var fm = $$('.fx-fmt'), t3 = el('div', 'fj-fmt3', '<div class="fj-tabs" role="tablist"><button type="button" role="tab">Charla</button><button type="button" role="tab">Taller</button><button type="button" role="tab">Consultoría</button></div>'); var gr = el('div', 'fj-grupo'); fm[0].before(gr); gr.append(t3); fm.forEach(function (x) { gr.append(x); }); var tb = $$('button', t3);
    S.fmt = function (i, ir) { elige(tb, i); fm.forEach(function (s, k) { s.classList.toggle('fuera', k !== i); }); if (ir) W.scrollTo({ top: t3.getBoundingClientRect().top + W.scrollY - 64, behavior: 'smooth' }); }; tb.forEach(function (b, i) { b.onclick = function () { S.fmt(i, t3.getBoundingClientRect().top < 66); }; });
    fm.forEach(function (s) { var P = [$('.fx2-pain', s), $$('.fx2-col', s)[0], $('.fx2-col--get', s)], N = ['¿Te pasa esto?', $('.fx-h', P[1]).textContent, 'Te llevas'], t = el('div', 'fj fj-tabs'); t.innerHTML = N.map(function (n) { return '<button type="button" role="tab">' + n + '</button>'; }).join(''); $('.fx2-top', s).after(t); var bs = $$('button', t);
      s._p = function (i) { elige(bs, i); P.forEach(function (p, k) { p.classList.toggle('ve', k === i); }); acs.forEach(function (a, k) { a.setAttribute('aria-expanded', k === i); }); };
      var acs = P.map(function (p, i) { p.classList.add('fj-p'); var a = el('button', 'fj fj-ac', N[i]); a.type = 'button'; a.onclick = function () { s._p(a.getAttribute('aria-expanded') === 'true' ? -1 : i); }; p.before(a); return a; }); bs.forEach(function (b, i) { b.onclick = function () { s._p(i); }; }); var bt = $('.fx-svc-btn', s); s._b = [bt, bt.parentNode]; });
    D.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#f-"]'); if (!a || V[3] !== 'a') return; var i = fm.findIndex(function (s) { return '#' + s.id === a.getAttribute('href'); }); if (i < 0) return; e.preventDefault(); S.fmt(i, true); });
  }
  $$('.foot .foot-in > div').slice(1).forEach(function (d) { var a = el('button', 'fj fj-ac', $('h4', d).textContent); a.type = 'button'; a.setAttribute('aria-expanded', 'false'); a.onclick = function () { a.setAttribute('aria-expanded', d.classList.toggle('abre')); }; d.prepend(a); });
  /* ---- aplicar */
  function pon(i, v) {
    V[i] = v; F[i].els.forEach(function (e) { if (v === '0') e.removeAttribute('data-fx'); else e.setAttribute('data-fx', v); });
    if (!serv) { if (i === 2 && cm) { desliza(cm, v === 'a'); if (v === 'b') S.cien(0); W.dispatchEvent(new Event('scroll')); } if (i === 6) desliza($('.qs-team'), v === 'b'); if (i === 7) desliza($('.qs-foot'), v === 'a'); if (i === 0) W.dispatchEvent(new Event('resize')); }
    else { if (i === 0) desliza($('#inicio .stat-row'), v === 'b'); if (i === 1) desliza($('#dolor .fx-pcs'), v === 'b'); if (i === 2) { desliza($('.fx-tl'), v === 'b'); desliza($('.fx-gl'), v === 'a'); W.dispatchEvent(new Event('resize')); }
      if (i === 3) { t3.classList.toggle('ve', v === 'a'); if (v === 'a') S.fmt(0); else fm.forEach(function (s) { s.classList.remove('fuera'); }); fm.forEach(function (s) { s._p(v === 'a' ? 0 : -1); if (v === '0') s._b[1].append(s._b[0]); else $('.fx2', s).append(s._b[0]); }); } }
  }
  var bar = el('div', 'fj-barra', '<div><b></b><span></span></div><div class="bt"><button type="button">Ahora</button><button type="button">A</button><button type="button">B</button></div><small></small>'), bb = $$('button', bar), act = -1, base = 0; D.body.append(bar); D.body.classList.add('con-barra');
  function alto() { return D.documentElement.scrollHeight - 96; } base = alto(); F.forEach(function (f) { f.h0 = f.els.reduce(function (a, e) { return a + e.offsetHeight; }, 0); }); if (!serv) F[6].h0 -= F[7].h0;
  V.slice().forEach(function (v, i) { pon(i, v); });
  function pinta() { var f = F[act], v = V[act], h = f.els.reduce(function (a, e) { return a + e.offsetHeight; }, 0); if (!serv && act === 6) h -= F[7].els[0].offsetHeight; $('b', bar).textContent = f[0]; $('span', bar).textContent = v === '0' ? 'Como está ahora' : v === 'a' ? f[2] : f[3]; bb.forEach(function (b, k) { b.setAttribute('aria-pressed', '0ab'[k] === v); }); bb[2].hidden = !f[3];
    $('small', bar).innerHTML = 'Franja ' + (act + 1) + ' de ' + F.length + ': de ' + f.h0 + ' a ' + h + ' px. Página: ' + (base / 760).toFixed(1).replace('.', ',') + ' → ' + (alto() / 760).toFixed(1).replace('.', ',') + ' pantallas. Código <b style="display:inline;font-size:14px">' + V.join('') + '</b>'; }
  function mira() { var y = W.innerHeight * .4, k = 0; F.forEach(function (f, i) { if (f.els.some(function (e) { var r = e.getBoundingClientRect(); return e.offsetHeight && r.top <= y; })) k = i; }); if (k !== act) { act = k; pinta(); } }
  bb.forEach(function (b, k) { b.onclick = function () { var e = F[act].els[0], t = e.getBoundingClientRect().top; pon(act, '0ab'[k]); if (t < 0) W.scrollTo({ top: e.getBoundingClientRect().top + W.scrollY - 64, behavior: 'instant' }); history.replaceState(null, '', '?f=' + V.join('') + location.hash); pinta(); }; });
  var q = 0; W.addEventListener('scroll', function () { if (!q) { q = 1; requestAnimationFrame(function () { q = 0; mira(); }); } }, { passive: true }); mira(); setTimeout(pinta, 800); W.__franjas = { F: F, V: V, pon: pon, pinta: pinta };
})();
