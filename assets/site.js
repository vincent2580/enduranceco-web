/* enduranceco.es — site.js v3 (portada ronda 3, nota de Alejandro, 12 dic 2026; también sirve a las páginas interiores). Plain JS, sin librerías ni peticiones externas, nada guardado en el navegador.
   Basado en /assets/site.js (v2). ?still=1 o prefers-reduced-motion → html.still: todo visible, sin animaciones, sin fijar secciones. */
(function () {
  'use strict';
  // ¿Quién eres?: al pasar el cursor por una ficha, 'reveal' = en la ficha señalada la imagen sube arriba y debajo aparece lo que ofrecemos (Vincent, 13 dic);
  // 'self' = se da la vuelta la señalada; 'others' = se dan la vuelta las OTRAS dos (versión anterior).
  // 'none' (Alejandro, 14 dic): sin resumen al pasar el cursor; un sonar invita a elegir y la ficha elegida abre el recuadro de abajo.
  var FLIP_MODE = 'none';

  var D = document, H = D.documentElement, W = window;
  var TOQUE = W.matchMedia && W.matchMedia('(pointer: coarse)').matches;   // móvil y tableta: fondos animados más ligeros
  var STILL = /[?&]still=1/.test(location.search);
  var REDUCED = STILL || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (REDUCED) H.classList.add('still');
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function anim(el, kf, o) { if (!el || !el.animate || REDUCED) return null; return el.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.16,1,.3,1)' }, o)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var topbar = $('.topbar'), rulerNav = $('[data-ruler]');
  function bars() { return (topbar ? topbar.getBoundingClientRect().height : 0) + (rulerNav ? rulerNav.getBoundingClientRect().height : 0); }

  // ------------------------------------------------------------------------------------------------ top bar shadow
  function onTop() { if (topbar) topbar.classList.toggle('scrolled', W.scrollY > 6); }
  W.addEventListener('scroll', onTop, { passive: true }); onTop();
  // línea azul de recorrido a la izquierda (Alejandro, 14 dic; sustituye a la regleta 0/100): --sp de 0 a 1 según lo bajado
  (function () {
    var line = D.createElement('div'); line.className = 'scroll-line'; line.setAttribute('aria-hidden', 'true'); D.body.appendChild(line);
    var ticking = false;
    function set() { ticking = false; var max = H.scrollHeight - W.innerHeight; H.style.setProperty('--sp', max > 0 ? Math.min(1, Math.max(0, W.scrollY / max)).toFixed(4) : '0'); }
    function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(set); } }
    W.addEventListener('scroll', req, { passive: true }); W.addEventListener('resize', req); set();
  })();

  // ------------------------------------------------------------------------------------------------ hero: Proa sweep + data layer (igual que v2)
  function heroIntro() {
    var svg = $('[data-hero-svg]'); if (!svg) return;
    var sigs = $$('.sig animateMotion', svg);
    function signals() { sigs.forEach(function (a, i) { setTimeout(function () { try { a.beginElement(); a.parentNode.classList.add('on'); } catch (e) {} }, i * 520); }); }
    if (REDUCED) return;
    $$('.h-mark .pm', svg).forEach(function (p, i) {
      anim(p, [{ transform: 'translateX(-70px)', clipPath: 'inset(0 100% 0 0)', opacity: 0 }, { transform: 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 }],
        { duration: 1000, delay: 120 + i * 140, easing: 'cubic-bezier(.2,.9,.1,1)' });
    });
    $$('.hl', svg).forEach(function (l, i) { l.style.strokeDasharray = '1'; anim(l, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 900 + i * 120, easing: 'cubic-bezier(.65,0,.35,1)' }); });
    $$('.hn', svg).forEach(function (n, i) { n.style.transformBox = 'fill-box'; n.style.transformOrigin = 'center'; anim(n, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'scale(1)' }], { duration: 500, delay: 850 + (i % 2) * 380 + ((i / 2) | 0) * 110 }); });
    $$('.hn-faint, .hn-dot-f', svg).forEach(function (n, i) { anim(n, [{ opacity: 0 }, { opacity: .3 }], { duration: 800, delay: 1300 + i * 40, fill: 'backwards' }); });
    var ring = $('.ht-ring', svg), core = $('.ht-core', svg);
    [ring, core].forEach(function (c) { if (c) { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; } });
    anim(ring, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, delay: 1550 });
    anim(core, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 500, delay: 1750 });
    anim($('.ht-lbl', svg), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 1850 });
    $$('.ht-line > span').forEach(function (s, i) { anim(s, [{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 1000, delay: 300 + (s.classList.contains('cycler') ? 2 : i) * 140 }); });
    var seq = ['.hero-copy .eyebrow', '.hero-copy .sub-slogan', '.hero-copy .lead', '.hero-cta', '.peek-taller', '.peek-crm'];
    seq.forEach(function (sel, i) { anim($(sel), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 200 + i * 130 }); });
    setTimeout(function () {
      signals();
      if (core) anim(core, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out', fill: 'none' });
      startCycler();
    }, 2200);
  }

  // ------------------------------------------------------------------------------------------------ texto azul que cambia (abajo a la derecha del título)
  function startCycler() {
    var w = $('[data-cy-word]'); if (!w || REDUCED) return;
    var words = ['talleres a dos voces', 'consultoría de 3 a 5 días', 'CRM a medida', 'IA y automatización', 'formación comercial'];
    var i = 0, cyc = w.closest('.cycler'), timer = null;
    function step() {
      if (D.hidden) return; i = (i + 1) % words.length;
      var a = w.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.7,0,.84,0)' });
      a.onfinish = function () { w.textContent = words[i]; w.animate([{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); };
    }
    timer = setInterval(step, 2400);
    if (cyc) { cyc.addEventListener('mouseenter', function () { clearInterval(timer); timer = null; }); cyc.addEventListener('mouseleave', function () { if (!timer) timer = setInterval(step, 2400); }); }
  }

  // ------------------------------------------------------------------------------------------------ the 0/100 ruler: live scroll-spy (igual que v2; un destino puede traer su propio punto de llegada: el._goto())
  function ruler() {
    var nav = rulerNav; if (!nav) return;
    var links = $$('[data-ruler] a[data-target]');
    var steps = links.map(function (a) { return { a: a, li: a.parentNode, p: +a.getAttribute('data-p'), el: D.getElementById(a.getAttribute('data-target')), sub: a.getAttribute('data-sub') || a.textContent }; })
      .filter(function (s) { return s.el; });
    if (!steps.length) return;
    var fill = $('.ruler-fill', nav), prow = $('.ruler-prow', nav), num = $('[data-rnum]', nav), now = $('[data-rnow]', nav), track = $('.ruler-track', nav);
    var cur = -1, shown = -1, lock = null;
    function offset() { return bars(); }
    function line() { var o = offset(); return W.scrollY + o + (W.innerHeight - o) * 0.3; }
    function compute() {
      var y = line(), docH = H.scrollHeight, bottom = W.scrollY + W.innerHeight >= docH - 2;
      var tops = steps.map(function (s) { return s.el.getBoundingClientRect().top + W.scrollY; });
      var i = 0; for (var k = 0; k < tops.length; k++) if (tops[k] <= y) i = k;
      var pos = steps[i].p;
      if (i < steps.length - 1) {
        // primer tramo: se mide desde donde está la línea con la página arriba del todo, así al cargar marca siempre 0 (antes salía 4)
        var from = i === 0 ? Math.max(tops[0], y - W.scrollY) : tops[i];
        var f = Math.max(0, Math.min(1, (y - from) / Math.max(1, tops[i + 1] - from))); pos = steps[i].p + f * (steps[i + 1].p - steps[i].p);
      }
      if (bottom) { i = steps.length - 1; pos = 100; }
      if (lock !== null) { i = lock; pos = steps[lock].p; }
      return { i: i, pos: pos };
    }
    function set(st) {
      if (fill) fill.style.transform = 'scaleX(' + (st.pos / 100) + ')';
      if (prow) prow.style.left = st.pos + '%';
      if (num) num.textContent = String(Math.round(st.pos));
      if (track) { track.style.setProperty('--pos', st.pos.toFixed(2)); track.style.setProperty('--track-w', track.clientWidth + 'px'); }
      if (st.i !== cur) {
        cur = st.i;
        steps.forEach(function (s, k) {
          s.li.classList.toggle('on', k === cur); s.li.classList.toggle('done', k < cur);
          if (k === cur) s.a.setAttribute('aria-current', 'step'); else s.a.removeAttribute('aria-current');
        });
        nav.setAttribute('data-active', steps[cur].el.id);
        if (now && shown !== cur) {
          shown = cur;
          var t = steps[cur].sub;
          if (REDUCED || !now.animate) now.textContent = t;
          else { var a = now.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 140 }); a.onfinish = function () { now.textContent = t; now.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.16,1,.3,1)' }); }; }
          if (!REDUCED && track) { track.classList.remove('pulse'); void track.offsetWidth; track.classList.add('pulse'); }
        }
      }
    }
    function update() { set(compute()); }
    W.addEventListener('scroll', update, { passive: true }); W.addEventListener('resize', update);
    if ('onscrollend' in W) W.addEventListener('scrollend', update);
    if (W.ResizeObserver) new ResizeObserver(update).observe(D.body);
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { W.addEventListener(ev, function (e) { if (ev === 'keydown' && (e.key === 'Enter' || e.key === ' ')) return; lock = null; }, { passive: true }); });
    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var s = steps.filter(function (x) { return x.a === a; })[0]; if (!s) return;
        e.preventDefault();
        var y = typeof s.el._goto === 'function' ? s.el._goto() : s.el.getBoundingClientRect().top + W.scrollY - offset() - 8;
        lock = steps.indexOf(s);
        W.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#' + s.el.id);
        set(compute());
        var f = s.el.getAttribute('aria-hidden') === 'true' ? s.el.closest('section') : s.el;
        if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
      });
    });
    W.__ruler = function () { var st = compute(); return { active: steps[st.i].el.id, pos: st.pos, shown: nav.getAttribute('data-active') }; };
    W.__rulerUnlock = function () { lock = null; };
    update();
  }

  // ------------------------------------------------------------------------------------------------ tabs genéricos (Qué hacemos): flechas/Inicio/Fin
  function tabs(root, onChange) {
    var btns = $$('[role="tab"]', root);
    function sel(b, focus) {
      btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        var p = D.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) b.focus();
      if (onChange) onChange(b);
      var p = D.getElementById(b.getAttribute('aria-controls'));
      if (p && !REDUCED) anim(p, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, fill: 'none' });
      W.dispatchEvent(new Event('r3:layout'));
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(b, false); });
      b.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = null;
        if (k) n = btns[(i + k + btns.length) % btns.length]; else if (e.key === 'Home') n = btns[0]; else if (e.key === 'End') n = btns[btns.length - 1];
        if (n) { e.preventDefault(); sel(n, true); }
      });
    });
    return sel;
  }

  // ------------------------------------------------------------------------------------------------ 01 · ¿Quién eres?: tres fichas (clic = elegir; ratón encima = giro)
  function quienEres() {
    var root = $('[data-qe]'); if (!root) return;
    root.setAttribute('data-flip', /^(self|others|reveal|none)$/.test(FLIP_MODE) ? FLIP_MODE : 'reveal');
    var cards = $$('.qe-card', root);
    function arrow() {                                       /* (23 dic) la flecha del recuadro sale de la ficha elegida */
      var b = $('.qe-card[aria-selected="true"]', root); if (!b) return; var br = b.getBoundingClientRect();
      $$('.qe-panel', root).forEach(function (p) { var pr = p.getBoundingClientRect(); if (pr.width) p.style.setProperty('--ax', Math.round(br.left + br.width / 2 - pr.left) + 'px'); });
    }
    tabs(root, function (b) { root.setAttribute('data-chosen', b.getAttribute('data-k')); requestAnimationFrame(arrow); });
    W.addEventListener('resize', arrow);
    var canHover = !REDUCED && W.matchMedia && W.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;
    var timer = 0;
    function hot(c) {
      clearTimeout(timer);
      cards.forEach(function (x) { x.classList.toggle('is-hot', x === c); });
      root.setAttribute('data-hover', c.getAttribute('data-k'));
    }
    function cool() { clearTimeout(timer); timer = setTimeout(function () { cards.forEach(function (x) { x.classList.remove('is-hot'); }); root.removeAttribute('data-hover'); }, 140); }
    cards.forEach(function (c) {
      c.addEventListener('mouseenter', function () { hot(c); });
      c.addEventListener('mouseleave', cool);
      c.addEventListener('focus', function () { if (c.matches(':focus-visible')) hot(c); });
      c.addEventListener('blur', cool);
    });
  }

  // ------------------------------------------------------------------------------------------------ 02 · ventana animada del CRM B2C (ilustrativa, datos inventados)
  function crmTour() {
    var fig = $('[data-crm]'); if (!fig) return;
    var st = $('.cm-stage', fig), ring = $('.cm-ring', st), cur = $('.cm-cursor', st), cap = $('[data-cm-cap]', st);
    var dots = $$('[data-cm-dots] button', fig), pauseBtn = $('[data-cm-pause]', fig), who = $('[data-cm-who]', st);
    var typeEl = $('[data-cm-type]', st), fullText = typeEl ? typeEl.textContent : '', rows = $$('.cm-row', st), names = $$('[data-cm-stages] span', st);
    var STEPS = [
      { view: 'comercial', who: ['NR', 'Comercial', 'Nerea Ruiz'], t: '[data-cm-target="next"]', cap: 'Cada perfil abre su propio inicio: el comercial ve primero su próxima tarea.' },
      { view: 'comercial', who: ['NR', 'Comercial', 'Nerea Ruiz'], t: '[data-cm-target="ai"]', ai: 1, cap: 'IA: prepara la respuesta con el contexto del cliente. Nada sale sin tu clic.' },
      { view: 'comercial', who: ['NR', 'Comercial', 'Nerea Ruiz'], t: '[data-cm-target="auto"]', auto: 1, cap: 'Automatización: tareas, recordatorios y avisos al equipo, sin tocar nada.' },
      { view: 'direccion', who: ['DG', 'Dirección', 'Diego Gil'], t: '[data-cm-target="data"]', cap: 'Datos: dirección ve dónde se para cada venta y lo cambia al momento.' },
      { view: 'comercial', who: ['AL', 'Jefa de equipo', 'Ana López'], t: '[data-cm-stages]', custom: 1, cap: 'Personalización: tus fases, tus campos y tus perfiles. Aquí, un concesionario.' }
    ];
    var i = -1, playing = !REDUCED, vis = false, tick = 0, subs = [];
    function later(fn, ms) { subs.push(setTimeout(fn, ms)); }
    function clearSubs() { subs.forEach(clearTimeout); subs = []; }
    function place(sel, ai) {
      var t = $(sel, st); if (!t) return;
      var r0 = st.getBoundingClientRect(), r = t.getBoundingClientRect(), pad = r0.width / 72 * .6;
      ring.style.left = (r.left - r0.left - pad) + 'px'; ring.style.top = (r.top - r0.top - pad) + 'px';
      ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
      ring.classList.add('on'); ring.classList.toggle('ai', !!ai);
      if (!REDUCED) {
        cur.classList.add('on');
        cur.style.transform = 'translate(' + (r.left - r0.left + r.width * .78) + 'px,' + (r.top - r0.top + r.height * .62) + 'px)';
        later(function () { cur.classList.remove('click'); void cur.offsetWidth; cur.classList.add('click'); }, 950);
      }
    }
    function setWho(w) {
      var av = $('[data-cm-av]', st), ro = $('[data-cm-role]', st), nm = $('[data-cm-name]', st);
      if (ro.textContent === w[1] && nm.textContent === w[2]) return;
      av.textContent = w[0]; ro.textContent = w[1]; nm.textContent = w[2];
      if (!REDUCED) { who.classList.remove('flash'); void who.offsetWidth; who.classList.add('flash'); later(function () { who.classList.remove('flash'); }, 900); }
    }
    function go(n) {
      clearSubs(); i = (n + STEPS.length) % STEPS.length; var s = STEPS[i];
      dots.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      var viewChange = st.getAttribute('data-view') !== s.view;
      st.setAttribute('data-view', s.view); st.setAttribute('data-tour-step', String(i));
      $('.cm-v-direccion', st).setAttribute('aria-hidden', s.view === 'direccion' ? 'false' : 'true');
      setWho(s.who);
      st.classList.toggle('custom', !!s.custom);
      names.forEach(function (sp) { sp.textContent = sp.getAttribute(s.custom ? 'data-b' : 'data-a'); });
      if (REDUCED) cap.textContent = s.cap;
      else { cap.classList.add('swap'); later(function () { cap.textContent = s.cap; cap.classList.remove('swap'); }, 260); }
      // automatización: las tareas entran una a una
      if (s.auto && !REDUCED) { st.classList.add('auto-run'); rows.forEach(function (r) { r.classList.remove('in'); }); rows.forEach(function (r, k) { later(function () { r.classList.add('in'); }, 500 + k * 450); }); }
      else { st.classList.remove('auto-run'); }
      // IA: la respuesta se escribe sola
      if (typeEl) {
        if (s.ai && !REDUCED) {
          typeEl.textContent = ''; st.classList.add('typing'); var k = 0;
          var typer = function () { k += 2; typeEl.textContent = fullText.slice(0, k); if (k < fullText.length) later(typer, 28); else later(function () { st.classList.remove('typing'); }, 600); };
          later(typer, 500);
        } else { st.classList.remove('typing'); typeEl.textContent = fullText; }
      }
      later(function () { place(s.t, s.ai); }, viewChange ? 480 : 60);
    }
    function loop() { clearTimeout(tick); if (playing && vis && !D.hidden && st.offsetParent) tick = setTimeout(function () { go(i + 1); loop(); }, 4300); }
    function setPlaying(p) { playing = p && !REDUCED; pauseBtn.setAttribute('aria-pressed', playing ? 'false' : 'true'); pauseBtn.textContent = playing ? 'Pausar' : 'Reanudar'; loop(); }
    dots.forEach(function (b) { b.addEventListener('click', function () { go(+b.getAttribute('data-step')); setPlaying(false); }); });
    pauseBtn.addEventListener('click', function () { setPlaying(!playing); });
    if (REDUCED) { pauseBtn.hidden = true; }
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis && i < 0) go(0); else if (vis) place(STEPS[i].t, STEPS[i].ai); loop(); }, { threshold: .35 }).observe(st);
    else { vis = true; go(0); loop(); }
    D.addEventListener('visibilitychange', loop);
    W.addEventListener('resize', function () { if (i >= 0) place(STEPS[i].t, STEPS[i].ai); });
    W.__crmTour = function () { return { step: i, playing: playing, view: st.getAttribute('data-view') }; };
  }

  // ------------------------------------------------------------------------------------------------ 03 · Cómo funciona: la ruta se dibuja al bajar, la Proa la recorre y cada boya revela su paso (lo revelado se queda)
  function comoFunciona() {
    var root = $('[data-cf]'); if (!root) return;
    var steps = $$('.cf-step', root), sum = $('.cf-sum', root), svg = $('.cf-route', root), base = $('.cf-r-base', root), draw = $('.cf-r-draw', root), prow = $('.cf-prow', root);
    var L = 1, startY = 0, endY = 1;
    function build() {
      var r0 = root.getBoundingClientRect(), w = r0.width, h = r0.height, narrow = W.innerWidth <= 900;
      svg.setAttribute('viewBox', '0 0 ' + w.toFixed(1) + ' ' + h.toFixed(1));
      var pts = steps.map(function (s) { var r = $('.cf-node', s).getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; });
      var sr = sum.getBoundingClientRect(), end = narrow ? [pts[0][0], sr.top - r0.top + 24] : [sr.left - r0.left + sr.width / 2, sr.top - r0.top];
      var all = [[pts[0][0], 0]].concat(pts, [end]), d = 'M' + all[0][0].toFixed(1) + ' ' + all[0][1].toFixed(1);
      for (var k = 1; k < all.length; k++) {
        var a = all[k - 1], b = all[k], my = (b[1] - a[1]) / 2, sway = narrow ? 0 : (k % 2 ? 1 : -1) * Math.min(90, w * .07);
        d += ' C' + (a[0] + sway).toFixed(1) + ' ' + (a[1] + my).toFixed(1) + ' ' + (b[0] + sway).toFixed(1) + ' ' + (b[1] - my).toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
      }
      base.setAttribute('d', d); draw.setAttribute('d', d);
      L = draw.getTotalLength() || 1; draw.style.strokeDasharray = L + ' ' + L;
      startY = r0.top + W.scrollY; endY = startY + end[1];
      upd();
    }
    function upd() {
      var lineY = W.scrollY + W.innerHeight * .6, vh = W.innerHeight;
      var p = REDUCED ? 1 : clamp((lineY - startY) / Math.max(1, endY - startY), 0, 1);
      // find the length whose point is at the reading line (the route always goes down)
      var lo = 0, hi = L, target = p * (endY - startY);
      for (var it = 0; it < 18; it++) { var mid = (lo + hi) / 2; if (draw.getPointAtLength(mid).y < target) lo = mid; else hi = mid; }
      var len = p >= 1 ? L : lo, pt = draw.getPointAtLength(len), pt2 = draw.getPointAtLength(Math.min(L, len + 2)), pt1 = draw.getPointAtLength(Math.max(0, len - 2));
      draw.style.strokeDashoffset = (L - len).toFixed(1);
      var ang = Math.atan2(pt2.y - pt1.y, pt2.x - pt1.x) * 180 / Math.PI;
      prow.style.transform = 'translate(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg)';
      steps.forEach(function (s) { if (!s.classList.contains('in') && (REDUCED || $('.cf-node', s).getBoundingClientRect().top < vh * .6 + 4)) s.classList.add('in'); });
      if (sum && !sum.classList.contains('in') && (REDUCED || sum.getBoundingClientRect().top < vh * .85)) sum.classList.add('in');
    }
    W.addEventListener('scroll', upd, { passive: true }); W.addEventListener('resize', build); W.addEventListener('r3:layout', build);
    if (W.ResizeObserver) new ResizeObserver(function () { build(); }).observe(root);
    build();
  }

  // ------------------------------------------------------------------------------------------------ (páginas interiores) icon animations when cards enter + IA hero echo — igual que v2
  function reveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in W) || REDUCED) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .2 });
    els.forEach(function (e) { io.observe(e); });
  }
  function echo() {
    var st = $('[data-echo]'); if (!st) return;
    if (REDUCED || !('IntersectionObserver' in W)) { st.setAttribute('data-stage', '5'); return; }
    var played = false;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || played) return; played = true; o.disconnect();
      [1, 2, 3, 4, 5].forEach(function (n, i) { setTimeout(function () { st.setAttribute('data-stage', String(n)); }, 350 + i * 900); });
    }, { threshold: .35 }).observe(st);
  }

  // ------------------------------------------------------------------------------------------------ 04 · El método: ventana fija + barco (tormenta → calma; iceberg en «Objeciones»)
  function metodo() {
    var sec = $('[data-metodo]'); if (!sec) return;
    var track = $('.m-track', sec), content = $('.m-content', sec), mj = $('[data-mj]', sec), items = $$('li', mj), anchor = $('.m-anchor', sec), cv = $('[data-sea]', sec);
    var N = items.length, OBJ = 5, auto = false, s = 0, sScene = 0, lastNow = -1, play = -1, rafA = 0, SEG = 5.6;   // (Alejandro, 29 dic) ya no se fija la ventana: con las etapas en fila, el recorrido avanza solo (SEG segundos) al llegar a la vista
    function layout() {
      auto = !REDUCED && Math.abs(items[0].getBoundingClientRect().top - items[N - 1].getBoundingClientRect().top) < 4;
      sec.classList.toggle('auto', auto);
      sizeCanvas(); update();
    }
    // posición del ancla «Objeciones» (regleta 62) y punto de llegada al pulsarla
    function placeAnchor() {
      anchor.style.top = (items[OBJ].getBoundingClientRect().top - track.getBoundingClientRect().top) + 'px';
    }
    anchor._goto = function () {
      if (auto) return sec.getBoundingClientRect().top + W.scrollY - bars();
      return items[OBJ].getBoundingClientRect().top + W.scrollY - W.innerHeight * .55;
    };
    function compute() {
      if (REDUCED) return N - 1;
      if (auto) { W.__metodoOla = -1; return play < 0 ? 0 : clamp(play / SEG, 0, 1) * (N - 1); }
      W.__metodoOla = -1;
      var lineY = W.innerHeight * .62, tops = items.map(function (li) { return li.getBoundingClientRect().top; });
      if (tops[0] > lineY) return clamp(-(tops[0] - lineY) / 400, -1, 0);
      var k = 0; for (var j = 0; j < N; j++) if (tops[j] <= lineY) k = j;
      if (k >= N - 1) return N - 1;
      return k + clamp((lineY - tops[k]) / Math.max(1, tops[k + 1] - tops[k]), 0, 1);
    }
    // arranca una sola vez, cuando la línea de etapas entra en pantalla; se puede seguir bajando en cualquier momento
    function avanza() {
      if (!auto || rafA || play >= SEG) return;
      var b = mj.getBoundingClientRect(); if (play < 0 && (b.top > W.innerHeight * .8 || b.bottom < bars())) return;
      var prev = 0; if (play < 0) play = 0;
      rafA = requestAnimationFrame(function paso(t) {
        play += prev ? Math.min((t - prev) / 1000, .1) : 0; prev = t; update();
        rafA = auto && play < SEG ? requestAnimationFrame(paso) : 0;
      });
    }
    function update() {
      avanza(); s = compute(); placeAnchor();
      var sc = Math.max(0, s), now = REDUCED ? -1 : Math.min(N - 1, Math.floor(sc + .02));
      mj.style.setProperty('--fill', (sc / (N - 1)).toFixed(4));
      if (now !== lastNow || REDUCED) {
        lastNow = now;
        items.forEach(function (li, k) { li.classList.toggle('on', REDUCED || k <= sc + .02); li.classList.toggle('now', k === now); });
      }
      if (REDUCED) drawScene(0);
    }
    W.addEventListener('scroll', update, { passive: true });
    W.addEventListener('resize', layout); W.addEventListener('r3:layout', function () { setTimeout(update, 30); });

    // ---- escena (canvas 2D): mar en perspectiva (líneas), barco a vela de trazo fino, tormenta, cielo despejado, iceberg
    var ctx = cv ? cv.getContext('2d') : null, dpr = 1, CW = 0, CH = 0, small = false, t0 = performance.now(), flash = 0, nextFlash = 2;
    var STARS = []; for (var q = 0; q < 70; q++) STARS.push([Math.random(), Math.random() * .42, Math.random() * 6.28, .5 + Math.random()]);
    var DROPS = []; for (var q2 = 0; q2 < 140; q2++) DROPS.push([Math.random(), Math.random(), .7 + Math.random() * .6]);
    var CLOUDS = []; for (var q3 = 0; q3 < 9; q3++) CLOUDS.push([Math.random(), .04 + Math.random() * .22, .12 + Math.random() * .16, Math.random()]);
    function sizeCanvas() {
      if (!cv) return;                                    // sin barco (portada 18 dic): el fondo lo dibuja la propia página
      var r = cv.getBoundingClientRect(); small = r.width < 760;
      dpr = Math.min(W.devicePixelRatio || 1, small ? 1.5 : 2);
      CW = Math.max(1, r.width); CH = Math.max(1, r.height);
      cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
      // (Alejandro, 15 dic) el barco recorre la línea de etapas: de «Mentalidad» (0) a «Seguimiento y referidos» (100)
      DOTX = items.map(function (li) { var d = $('.dot', li) || li, b = d.getBoundingClientRect(); return b.left + b.width / 2 - r.left; });
      if (!DOTX.length || DOTX[DOTX.length - 1] - DOTX[0] < CW * .5) DOTX = null;     // etapas en columna (móvil): barco fijo
    }
    var DOTX = null;
    function shipBaseX(sv) {
      if (!DOTX) return CW * (small ? .7 : .76);
      var i = clamp(Math.floor(sv), 0, DOTX.length - 1), f = clamp(sv - i, 0, 1), j = Math.min(i + 1, DOTX.length - 1);
      return DOTX[i] + (DOTX[j] - DOTX[i]) * f;
    }
    function sstep(a, b, x) { var u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }
    var HZ = .5;
    function rowY(tt) { var y0 = CH * HZ; return y0 + (CH - y0) * Math.pow(tt, 1.55); }
    function wave(tt, x, time, storm) {
      var a = (3 + 26 * tt) * (.16 + storm * .95), f = .011 / (.35 + tt);
      return Math.sin(x * f + time * (1.1 + storm * 1.4) + tt * 9) * a * .62 + Math.sin(x * f * 2.6 - time * (1.6 + storm) + tt * 4) * a * (.18 + .3 * storm) + Math.sin(x * f * 5.3 + time * 2.4) * a * .12 * storm;
    }
    function ship(x, y, sc, ang, yaw, alpha) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc * yaw, sc); ctx.globalAlpha = alpha;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = 1.5 / sc;
      ctx.strokeStyle = 'rgba(225,238,255,.95)'; ctx.fillStyle = 'rgba(11,18,32,.85)';
      // casco
      ctx.beginPath(); ctx.moveTo(-.5, -.07); ctx.lineTo(.5, -.09); ctx.quadraticCurveTo(.44, .04, .34, .09); ctx.lineTo(-.4, .09); ctx.quadraticCurveTo(-.48, .03, -.5, -.07); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-.46, -.02); ctx.lineTo(.46, -.035); ctx.stroke();
      for (var p = -.34; p < .36; p += .1) { ctx.beginPath(); ctx.arc(p, .025, .012, 0, 6.283); ctx.stroke(); }
      // bauprés y foque
      ctx.beginPath(); ctx.moveTo(.48, -.09); ctx.lineTo(.72, -.2); ctx.stroke();
      ctx.fillStyle = 'rgba(63,208,255,.10)';
      ctx.beginPath(); ctx.moveTo(.7, -.19); ctx.lineTo(.27, -.72); ctx.quadraticCurveTo(.42, -.36, .44, -.12); ctx.closePath(); ctx.fill(); ctx.stroke();
      // palos y velas cuadras
      var masts = [[-.24, .64], [.02, .8], [.27, .66]];
      masts.forEach(function (m) {
        ctx.beginPath(); ctx.moveTo(m[0], -.07); ctx.lineTo(m[0], -m[1] - .06); ctx.stroke();
        var n = 3, h = (m[1] - .12) / n;
        for (var k = 0; k < n; k++) {
          var top = -m[1] + k * h + .02, bot = top + h * .86, w = .11 + k * .025, bulge = .045 + k * .01;
          ctx.beginPath(); ctx.moveTo(m[0] - w, top); ctx.lineTo(m[0] + w, top);
          ctx.quadraticCurveTo(m[0] + w + bulge, (top + bot) / 2, m[0] + w, bot); ctx.lineTo(m[0] - w, bot);
          ctx.quadraticCurveTo(m[0] - w + bulge * .6, (top + bot) / 2, m[0] - w, top); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      });
      // bandera
      ctx.beginPath(); ctx.moveTo(.02, -.86); ctx.lineTo(.13, -.83); ctx.lineTo(.02, -.8); ctx.closePath(); ctx.fillStyle = 'rgba(63,208,255,.9)'; ctx.fill();
      ctx.restore();
    }
    function iceberg(x, y, sc, alpha) {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = alpha; ctx.lineJoin = 'round'; ctx.lineWidth = 1.6 / sc;
      ctx.fillStyle = 'rgba(214,240,255,.22)'; ctx.strokeStyle = 'rgba(220,245,255,.95)';
      ctx.beginPath(); ctx.moveTo(-.55, 0); ctx.lineTo(-.38, -.3); ctx.lineTo(-.22, -.24); ctx.lineTo(-.05, -.62); ctx.lineTo(.12, -.4); ctx.lineTo(.28, -.48); ctx.lineTo(.5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-.05, -.62); ctx.lineTo(.02, -.2); ctx.lineTo(-.22, -.24); ctx.moveTo(.02, -.2); ctx.lineTo(.28, -.48); ctx.stroke();
      ctx.globalAlpha = alpha * .35; ctx.setLineDash([.03, .03]);
      ctx.beginPath(); ctx.moveTo(-.55, 0); ctx.lineTo(-.7, .3); ctx.lineTo(-.1, .5); ctx.lineTo(.6, .28); ctx.lineTo(.5, 0); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    function drawScene(time) {
      if (!CW) return;
      var sv = REDUCED ? N - 1 : sScene;
      var storm = 1 - sstep(.2, 4.2, sv), clear = sstep(3.2, 5.6, sv);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, CW, CH);
      var y0 = CH * HZ;
      // cielo despejado: luna y estrellas
      if (clear > 0) {
        STARS.forEach(function (st) { ctx.globalAlpha = clear * .55 * (.55 + .45 * Math.sin(time * st[3] + st[2])); ctx.fillStyle = '#fff'; ctx.fillRect(st[0] * CW, st[1] * CH, 1.6, 1.6); });
        var mx = CW * .86, my = CH * .16, mr = Math.min(CW, CH) * .04, g = ctx.createRadialGradient(mx, my, mr * .2, mx, my, mr * 5);
        g.addColorStop(0, 'rgba(189, 235, 254,' + (.35 * clear) + ')'); g.addColorStop(1, 'rgba(63,208,255,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, mr * 5, 0, 6.283); ctx.fill();
        ctx.globalAlpha = .8 * clear; ctx.strokeStyle = '#E6F7FF'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.283); ctx.stroke();
      }
      // nubes de tormenta
      if (storm > .02) {
        CLOUDS.forEach(function (c) {
          var cx = ((c[0] + time * .006 * (1 + c[3])) % 1.3 - .15) * CW, cy = c[1] * CH, cw = c[2] * CW;
          ctx.globalAlpha = storm * .8;
          for (var b = 0; b < 4; b++) {
            var px = cx + cw * (b / 4), py = cy + Math.sin(b * 1.7 + c[3] * 6) * cw * .03, pr = cw * (.2 + .06 * Math.sin(b + c[3] * 4));
            var cg = ctx.createRadialGradient(px, py, 0, px, py, pr); cg.addColorStop(0, 'rgba(40, 64, 91,.55)'); cg.addColorStop(1, 'rgba(40, 64, 91,0)');
            ctx.fillStyle = cg; ctx.save(); ctx.translate(px, py); ctx.scale(1, .45); ctx.translate(-px, -py); ctx.beginPath(); ctx.arc(px, py, pr, 0, 6.283); ctx.fill(); ctx.restore();
          }
        });
        // relámpago
        if (!REDUCED && storm > .55) {
          if (time > nextFlash) { flash = 1; nextFlash = time + 2.6 + Math.random() * 3.4; }
          if (flash > .02) {
            ctx.globalAlpha = flash * .1 * storm; ctx.fillStyle = '#CFEFFF'; ctx.fillRect(0, 0, CW, y0);
            ctx.globalAlpha = flash * .8 * storm; ctx.strokeStyle = '#E8F8FF'; ctx.lineWidth = 1.6; ctx.beginPath();
            var bx = CW * .3 + (nextFlash * 97 % 1) * CW * .4, by = CH * .06; ctx.moveTo(bx, by);
            for (var z = 0; z < 6; z++) { bx += (z % 2 ? -1 : 1) * CW * .015; by += (y0 - CH * .06) / 6; ctx.lineTo(bx, by); }
            ctx.stroke(); flash *= .86;
          }
        }
      }
      // horizonte
      ctx.globalAlpha = .35 + .2 * clear; ctx.strokeStyle = 'rgba(149, 219, 247,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(CW, y0); ctx.stroke();
      // barco e iceberg: posición en el mar (tt = profundidad 0 lejos → 1 cerca)
      var dodge = sstep(4.35, 4.95, sv) * (1 - sstep(5.55, 6.3, sv));
      var shipTT = .34 + .2 * dodge, shipX = shipBaseX(sv) - CW * .05 * dodge;
      var iceOn = sv > 3.8 && sv < 6.8, iceP = clamp((sv - 3.8) / 3, 0, 1), iceTT = .34, iceX = shipBaseX(sv) + CW * (.5 - iceP);
      var iceA = sstep(3.8, 4.3, sv) * (1 - sstep(6.2, 6.8, sv));
      // mar: filas de olas de lejos a cerca; barco e iceberg se pintan en su fila
      var R = small ? 12 : 17, dx = small ? 16 : 11, drawnShip = false, drawnIce = !iceOn;
      for (var j = 0; j < R; j++) {
        var tt = (j + 1) / R, y = rowY(tt);
        if (!drawnIce && tt >= iceTT) { drawnIce = true; var iy = rowY(iceTT) + wave(iceTT, iceX, time, storm) * .4; iceberg(iceX, iy, Math.min(CH * .3, CW * .36) * (.55 + iceTT), iceA * .75); }
        if (!drawnShip && tt >= shipTT) { drawnShip = true; drawShip(shipTT, shipX, storm, dodge, time); }
        ctx.globalAlpha = .1 + .42 * tt; ctx.strokeStyle = j % 3 === 1 ? 'rgba(63,208,255,1)' : 'rgba(220,235,255,1)'; ctx.lineWidth = .7 + tt * 1.3;
        ctx.beginPath();
        for (var x = -dx; x <= CW + dx; x += dx) { var yy = y + wave(tt, x, time, storm); if (x === -dx) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); }
        ctx.stroke();
      }
      if (!drawnShip) drawShip(shipTT, shipX, storm, dodge, time);
      // lluvia
      if (storm > .04) {
        var n = Math.round((small ? 70 : 140) * storm); ctx.globalAlpha = .28 * storm; ctx.strokeStyle = '#BFD9F2'; ctx.lineWidth = 1; ctx.beginPath();
        for (var d = 0; d < n; d++) { var dr = DROPS[d], rx = ((dr[0] * CW + time * 120 * dr[2]) % (CW + 40)) - 20, ry = (dr[1] * CH + time * 700 * dr[2]) % CH; ctx.moveTo(rx, ry); ctx.lineTo(rx - 7, ry + 20); }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function drawShip(tt, x, storm, dodge, time) {
      var y = rowY(tt), sc = Math.min(CH * .34, CW * .4) * (.5 + tt), h1 = wave(tt, x - sc * .3, time, storm), h2 = wave(tt, x + sc * .3, time, storm);
      var ang = Math.atan2(h2 - h1, sc * .6) * .9 + storm * .05 * Math.sin(time * 1.3) - dodge * .07;
      var yaw = 1 - .38 * dodge;
      // estela
      ctx.globalAlpha = .35; ctx.strokeStyle = 'rgba(220,240,255,1)'; ctx.lineWidth = 1;
      for (var k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - sc * (.45 + k * .12), y + (h1 + h2) / 2 + k * 3); ctx.lineTo(x - sc * (.6 + k * .2), y + (h1 + h2) / 2 + k * 5); ctx.stroke(); }
      ship(x, y + (h1 + h2) / 2 - sc * .02, sc, ang, yaw, .6);
    }
    var vis = false, raf = 0, last = 0;
    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
      sScene += (Math.max(0, s) - sScene) * Math.min(1, dt * 5);
      drawScene((now - t0) / 1000);
      raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (cv && !raf && vis && !D.hidden && !REDUCED) { last = 0; raf = requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec); else { vis = true; }
    D.addEventListener('visibilitychange', go);
    layout(); sScene = Math.max(0, s); drawScene(0); go();
    W.__metodo = function () { return { auto: auto, s: s, now: lastNow, fill: mj.style.getPropertyValue('--fill') }; };
  }

  // ------------------------------------------------------------------------------------------------ ¿Quién eres?: fondo de conexiones
  // (Alejandro, 15 dic; también en «De la primera señal…», en tono oscuro) Puntos que se mueven despacio y se unen cuando se acercan; de vez en cuando un pulso recorre una conexión.
  // Tres profundidades: al hacer scroll, los puntos cercanos se desplazan más que los lejanos (parallax).
  // Fondo de conexiones (Alejandro, 16 dic). Dos lógicas: ANTES del punto de convergencia, entropía que se ordena (puntos
  // sueltos unidos con líneas rectas que se van estrechando hacia el resultado); DESPUÉS, todo ondulado: los puntos pasan por
  // el resultado y siguen por sus líneas hasta salir por la derecha (no desaparecen) y vuelven a entrar por la izquierda.
  // Cuatro variantes de la parte ondulada y del fondo de segundo plano: ?red=a|b|c|d en la dirección (o data-net-variant).
  //   a · Haz       — nueve hebras que se abren en abanico; detrás, polvo de estrellas lento.
  //   b · Trenza    — hebras que se cruzan como una trenza; detrás, una retícula de puntos.
  //   c · Espectro  — muchas líneas paralelas, como una onda de sonido; detrás, una segunda red tenue.
  //   d · Corriente — un río de puntos con estela que se abre en delta; detrás, ondas desde el resultado.
  // ?red=1 = la versión anterior de capas fijas. Foco opcional: data-net-focus="x,y" (0–1). Por defecto, 0.82,0.5.
  function netBg(sec, tone) {
    if (!sec) return;
    var qv = (location.search.match(/[?&]red=([a-d1])\b/) || [])[1], V = qv || sec.getAttribute('data-net-variant') || 'b';
    if (V === '1') return netBgA(sec, tone);
    var RECTA = !sec.hasAttribute('data-net-focus');   // resto de franjas: solo la lógica recta (sin resultado ni ondas)
    // (19 dic) «serpiente»: la red no cruza en franja recta, va por un camino que ondula y toca arriba y abajo de la franja.
    // data-net-snake="1|2|3" (o ?serp=1|2|3): 1 una onda suave · 2 dos hebras que se cruzan · 3 zigzag
    var SN = RECTA ? ((location.search.match(/[?&]serp=([1-3zofb])\b/) || [])[1] || sec.getAttribute('data-net-snake') || '') : '';
    // «z»: zigzag quebrado al azar: unos pocos vértices que tocan arriba y abajo, unidos por tramos rectos (franja un 30 % más fina)
    if (SN === 'o') SN = '';                              // «o»: la franja original, tal cual
    var ZZ = null;
    function zigY(x) {
      if (!ZZ || ZZ.w !== w || ZZ.h !== h) { var nv = w < 700 ? 3 : Math.round(rnd(4, 6)), up = Math.random() < .5, pts2 = [], i;
        for (i = 0; i <= nv; i++) { var xx = (i === 0 ? -40 : i === nv ? w + 40 : (i + rnd(-.3, .3)) * w / nv); pts2.push([xx, up ? rnd(.06, .2) * h : rnd(.8, .94) * h]); up = !up; }
        ZZ = { w: w, h: h, p: pts2 }; }
      var P = ZZ.p; for (var j = 1; j < P.length; j++) if (x <= P[j][0]) { var t = (x - P[j - 1][0]) / (P[j][0] - P[j - 1][0]); return P[j - 1][1] + (P[j][1] - P[j - 1][1]) * Math.max(0, Math.min(1, t)); }
      return P[P.length - 1][1];
    }
    function snakeY(x, k) {
      if (SN === 'z') return zigY(x);
      var c = h / 2, A = Math.max(0, h / 2 - 34), u = x / Math.max(w, 1), ph = T * .12, n = w < 700 ? .9 : 1.25;
      if (SN === '2') return c + A * Math.sin(6.283 * u * (n * .85) + ph + k * Math.PI);
      if (SN === '3') { var f = ((u * n * 1.6 + ph / 6.283) % 1 + 1) % 1, tri = 1 - 4 * Math.abs(f - .5); return c + A * (Math.sin(tri * 1.5708)); }
      return c + A * Math.sin(6.283 * u * n + ph);
    }
    var LINE = tone === 'dark' ? '80,190,240' : tone === 'mid' ? '45,160,215' : '0,114,163', DOT = tone === 'dark' ? '110,210,250' : tone === 'mid' ? '60,175,228' : '0,114,163', K = tone === 'dark' ? 1.5 : 1.35;
    var GLOW = tone === 'dark' ? '63,208,255' : '0,150,210';
    var SOLO = sec.hasAttribute('data-net-solo-ola');
    var fo = (sec.getAttribute('data-net-focus') || '0.82,0.5').split(','), FX = +fo[0] || .82, FY = +fo[1] || .5;
    var cv = D.createElement('canvas'); cv.className = 'net-bg'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
    var ctx = cv.getContext('2d'), w = 0, h = 0, lastW = 0, dpr = 1, pts = [], back = [], rings = [], sig = [], nextSig = 0, fire = 0, OFF = 0, T = 0, fx = 0, fy = 0, ex = 0;
    var S = { a: 9, b: 14, c: 15, d: 0 }[V];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function sm(a, b, x) { var k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
    function spawn(p, anywhere) {
      p.x = anywhere ? rnd(-40, ex) : rnd(-80, -10); p.fy0 = rnd(-30, h + 30); p.vy = rnd(-14, 14); p.vx = rnd(16, 30);
      p.lane = rnd(-1, 1); p.z = [.6, .8, 1][Math.floor(Math.random() * 3)]; p.ph = rnd(0, 6.3); p.born = anywhere ? -9 : T;
      p.si = S ? Math.floor(Math.random() * S) : 0; p.fire = 0; p.sp = rnd(.4, 1.8); if (SN) { p.k = Math.random() < .5 ? 0 : 1; p.lane = (Math.random() + Math.random() - 1); } if (RECTA) { p.x = anywhere ? rnd(-40, w + 40) : rnd(-60, -20); p.vx = rnd(9, 20); } return p;
    }
    function size() {
      dpr = Math.min(W.devicePixelRatio || 1, TOQUE ? 1.25 : 1.5); var r = sec.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); fx = RECTA ? w + 60 : FX * w; fy = FY * h; ex = w + 30;
      if (pts.length && Math.abs(w - lastW) < 2) return; lastW = w;
      var n = RECTA ? Math.round(clamp(w * h / 3400, 60, 330) * (SN === 'f' ? .75 : SN === 'b' ? 1.1 : SN === 'z' ? .8 : SN ? 1.15 : 1)) : Math.round(clamp(fx * h / 3600, 50, 240) * (1 + .7 * (ex - fx) / Math.max(fx, 1))); pts = []; for (var i = 0; i < n; i++) pts.push(spawn({}, true));
      back = []; var nb = Math.round(clamp(w * h / 5200, 60, 320));
      for (i = 0; i < nb; i++) back.push({ x: rnd(0, w), y: rnd(-60, h + 60), vx: rnd(-4, 4), vy: rnd(-3, 3), r: rnd(.5, 1.4), ph: rnd(0, 6.3) });
    }
    // parte ondulada (después del resultado): y de la hebra / línea l en x
    function wave(l, x, si) {
      var v = clamp((x - fx) / (ex - fx), 0, 1), t = T;
      if (V === 'a') { var li = -1 + 2 * si / (S - 1); return fy + li * h * .36 * Math.pow(v, .85) + Math.sin(x * .017 - t * 1.6 + li * 1.3) * 26 * sm(0, .22, v); }
      if (V === 'b') { var lb = -1 + 2 * si / (S - 1);                     // juntas al salir del resultado; se van separando en orden
        return fy + lb * h * .2 * Math.pow(v, 1.35) + Math.sin(x * .016 - t * 1.3 + si * 6.283 / S) * h * .2 * Math.pow(v, 1.15) + Math.sin(x * .045 - t * 2.4 + si) * 5 * v; }
      if (V === 'c') { var lc = -1 + 2 * si / (S - 1); return fy + lc * h * .42 * sm(0, .55, v) + Math.sin(x * .028 - t * 2 + lc * .6) * 18 * Math.sin(Math.PI * Math.min(1, v * 1.15)) * (1 - .35 * Math.abs(lc)); }
      return fy + l * h * .46 * Math.pow(v, .7) + Math.sin(x * .012 + l * 3 - t * .9) * 30 * sm(0, .4, v) + Math.sin(x * .031 - t * 1.7 + l) * 7 * v;
    }
    function place(p) {
      if (RECTA && SN === 'f') { p.py = h / 2 + (p.fy0 / Math.max(h, 1) - .5) * h * .7; p.u = 0; }   // «f»: la original, un 30 % más fina, por el centro
      else if (RECTA && SN) { p.py = (SN === 'b' ? zigY(p.x) : snakeY(p.x, p.k)) + p.lane * (SN === 'b' ? 92 : SN === 'z' ? 56 : SN === '2' ? 34 : 48) + Math.sin(T * .8 + p.ph) * 6; p.u = 0; }
      else if (RECTA) { p.py = p.fy0; p.u = 0; }
      else if (p.x <= fx) {                                                        // antes: libre a la izquierda, en su carril al acercarse
        var u = clamp(p.x / fx, 0, 1), o = sm(.12, .85, u), sp = (h * .5 + 20) * Math.pow(1 - u, .85);
        p.py = p.fy0 * (1 - o) + (fy + p.lane * sp) * o; p.u = u;
      } else { p.py = wave(p.lane, p.x, p.si); p.u = 2; }
      p.px = p.x; p.py += OFF * (.55 + .45 * p.z); return p;
    }
    function glow(x, y, r, a) { var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + GLOW + ',' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + GLOW + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    function waveGrid(off2, near) {                                            // retícula que ondula como olas en 3D: zonas más y menos densas
        var g = 26, R = Math.max(w, h) * .8, tt = T;
        for (var gx = -g; gx < w + g; gx += g) for (var gy = -g; gy < h + g * 2; gy += g) {
          var ph1 = gx * .011 + tt * .7, ph2 = gy * .016 - tt * .55, ph3 = (gx + gy) * .006 + tt * .4;
          var zh = Math.sin(ph1) + Math.sin(ph2) + Math.sin(ph3);                                    // altura de la ola (−3…3)
          var px = gx + Math.cos(ph1) * 19 + Math.cos(ph3) * 12, py = gy + Math.cos(ph2) * 17 + Math.cos(ph3) * 12 + zh * 5 + off2;
          var d = Math.sqrt((px - fx) * (px - fx) + (py - fy) * (py - fy)), lift = (zh + 3) / 6;          // 0 valle … 1 cresta
          var a = (.02 + .2 * lift * lift + .1 * near * Math.max(0, 1 - d / R)) * K, rr = .4 + 1.4 * lift;
          ctx.fillStyle = 'rgba(' + DOT + ',' + Math.min(.6, a).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(px, py, rr, 0, 6.283); ctx.fill();
        }
    }
    function background(dt) {
      var i, b, off2 = OFF * .35;
      if (V === 'a' || V === 'c') {
        for (i = 0; i < back.length; i++) { b = back[i]; b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < -5) b.x = w + 5; else if (b.x > w + 5) b.x = -5; if (b.y < -60) b.y = h + 60; else if (b.y > h + 60) b.y = -60; }
      }
      if (V === 'a') {
        for (i = 0; i < back.length; i++) { b = back[i]; ctx.fillStyle = 'rgba(' + DOT + ',' + ((.1 + .12 * Math.sin(T * 1.1 + b.ph)) * K).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(b.x, b.y + off2, b.r, 0, Math.PI * 2); ctx.fill(); }
      } else if (V === 'b') { if (!sec.classList.contains('ola-clip')) waveGrid(off2, 1);   /* (19 dic) en la portada la retícula la pone la ola fija */
      } else if (V === 'c') {
        ctx.lineWidth = .7;
        for (i = 0; i < back.length; i++) for (var j = i + 1; j < back.length; j++) {
          var p = back[i], q = back[j], dx = p.x - q.x, dy = p.y - q.y, dd = dx * dx + dy * dy; if (dd > 6400) continue;
          ctx.strokeStyle = 'rgba(' + LINE + ',' + ((1 - Math.sqrt(dd) / 80) * .09 * K).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y + off2); ctx.lineTo(q.x, q.y + off2); ctx.stroke();
        }
        for (i = 0; i < back.length; i++) { b = back[i]; ctx.fillStyle = 'rgba(' + DOT + ',' + (.12 * K).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(b.x, b.y + off2, .9, 0, Math.PI * 2); ctx.fill(); }
      }
      if (V === 'b' || V === 'd') {                                            // sonar grande desde el resultado
        ctx.lineWidth = V === 'b' ? 1.3 : 1;
        for (i = 0; i < 9; i++) { var rr = ((T * 22 + i * 70) % 630) + 20, al = (1 - rr / 650) * (V === 'b' ? .2 : .13) * K;
          ctx.strokeStyle = 'rgba(' + LINE + ',' + al.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(fx, fy + OFF, rr, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    function strands() {                                                      // las líneas onduladas, dibujadas enteras (a, b, c)
      if (!S) return;
      for (var si = 0; si < S; si++) {
        ctx.strokeStyle = 'rgba(' + LINE + ',' + ((V === 'c' ? .2 : .26) * K).toFixed(3) + ')'; ctx.lineWidth = V === 'c' ? .9 : 1.1;
        ctx.beginPath(); ctx.moveTo(fx, fy + OFF);
        for (var x = fx; x <= ex; x += 8) ctx.lineTo(x, wave(0, x, si) + OFF); ctx.stroke();
      }
    }
    function draw(t, dt) {
      var r = sec.getBoundingClientRect(); OFF = 0; T = t;   // (18 dic) sin parallax: la red no se desplaza al bajar
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (SOLO) { waveGrid(0, RECTA ? 0 : 1); return; }   // (28 dic) data-net-solo-ola: solo la retícula de puntos que ondula (sin red recta, ondas ni sonar)
      if (!RECTA) background(dt); else if (!(sec.hasAttribute('data-ola') || sec.classList.contains('ola-clip') || sec.querySelector('.ola-clip'))) waveGrid(OFF * .35, 0);   // con data-ola, la retícula ya la pone la ola fija (sin dos retículas que no casan)
      var i, j, p, q, F = [fx, fy + OFF];
      for (i = 0; i < pts.length; i++) {
        p = pts[i]; p.fire = Math.max(0, p.fire - dt * 1.3);
        if (RECTA) { p.x += p.vx * dt * (.6 + .4 * p.z); p.vy = clamp(p.vy + rnd(-30, 30) * dt, -16, 16); p.fy0 += p.vy * dt;
          if (p.fy0 < -40) p.fy0 = h + 40; else if (p.fy0 > h + 40) p.fy0 = -40; if (p.x > w + 40) spawn(p, false); }
        else if (p.x <= fx) { var u0 = clamp(p.x / fx, 0, 1); p.x += p.vx * dt * (.8 + .45 * u0);
          p.vy = clamp(p.vy + rnd(-30, 30) * dt * (1 - u0), -22, 22); p.fy0 += p.vy * dt * (1 - u0);
          if (p.fy0 < -40) p.fy0 = h + 40; else if (p.fy0 > h + 40) p.fy0 = -40;
          if (p.x > fx) { fire = 1; if (rings.length < 5) rings.push({ t: 0 }); } }
        else { p.x += (V === 'd' ? 46 : 50) * dt * (p.sp || 1); if (p.x > ex) spawn(p, false); }   // por las ondas: cada punto a su ritmo
        place(p);
      }
      if (!RECTA) strands();
      ctx.lineWidth = 1; var NB = [];
      for (i = 0; i < pts.length; i++) NB.push([]);
      for (i = 0; i < pts.length; i++) {                                       // antes del resultado: uniones rectas
        p = pts[i]; if (p.u > 1) continue;
        for (j = i + 1; j < pts.length; j++) {
          q = pts[j]; if (q.u > 1) continue;
          var dx = p.px - q.px, dy = p.py - q.py; if (dx > 165 || dx < -165 || dy > 165 || dy < -165) continue;
          var d = Math.sqrt(dx * dx + dy * dy), zz = Math.min(p.z, q.z), max = (RECTA ? 140 : 160) * zz * (1 - .35 * Math.max(p.u, q.u));
          if (d < max) { if (RECTA) { NB[i].push(j); NB[j].push(i); } var fade = Math.min(1, (T - p.born) * 1.5, (T - q.born) * 1.5);
            ctx.strokeStyle = 'rgba(' + LINE + ',' + ((1 - d / max) * .5 * zz * K * fade).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(q.px, q.py); ctx.stroke(); }
        }
        if (!RECTA && p.u > .62) { ctx.strokeStyle = 'rgba(' + LINE + ',' + (.26 * sm(.62, 1, p.u) * K).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(F[0], F[1]); ctx.stroke(); }
      }
      for (i = 0; i < pts.length; i++) {
        p = pts[i]; var a = Math.min(1, (.36 + .3 * Math.sin(t * 1.4 + p.ph) + (p.u > 1 ? .25 : 0)) * p.z * K) * Math.min(1, (T - p.born) * 2);
        if (V === 'd' && p.u > 1) {                                              // corriente: cada punto deja estela
          ctx.strokeStyle = 'rgba(' + GLOW + ',' + (a * .55).toFixed(3) + ')'; ctx.lineWidth = 1.6 * p.z; ctx.beginPath(); ctx.moveTo(p.px, p.py);
          for (var k = 1; k <= 5; k++) { var xx = Math.max(fx, p.x - k * 7); ctx.lineTo(xx, wave(p.lane, xx) + OFF * (.55 + .45 * p.z)); } ctx.stroke();
        }
        if (p.u > 1 && V !== 'd') glow(p.px, p.py, 5 * p.z, .35 * a);
        if (p.fire > .02) { glow(p.px, p.py, 6 + 10 * p.fire, .55 * p.fire); a = Math.min(1, a + .5 * p.fire); }
        ctx.fillStyle = 'rgba(' + DOT + ',' + a.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.px, p.py, 1.2 + 1.8 * p.z, 0, Math.PI * 2); ctx.fill();
      }
      if (RECTA) {                                                              // señales que saltan de punto en punto, hacia la derecha
        if (dt && t > nextSig) { var c = Math.floor(Math.random() * pts.length), opts = NB[c].filter(function (j) { return pts[j].px > pts[c].px; });
          if (opts.length) { sig.push({ a: c, b: opts[Math.floor(Math.random() * opts.length)], t: 0, hop: 0 }); pts[c].fire = 1; } nextSig = t + rnd(.25, .6); }
        for (i = sig.length - 1; i >= 0; i--) {
          var sg = sig[i]; sg.t += dt; var A = pts[sg.a], B = pts[sg.b], ks = sg.t / .7;
          if (!A || !B || Math.abs(B.px - A.px) > 220 || Math.abs(B.py - A.py) > 220) { sig.splice(i, 1); continue; }
          if (ks >= 1) { B.fire = 1; var nx = (NB[sg.b] || []).filter(function (j) { return pts[j].px > B.px; });
            if (nx.length && sg.hop < 6 && Math.random() < .8) { sg.a = sg.b; sg.b = nx[Math.floor(Math.random() * nx.length)]; sg.t = 0; sg.hop++; } else sig.splice(i, 1); continue; }
          ctx.strokeStyle = 'rgba(' + GLOW + ',' + (.5 * K * (1 - Math.abs(ks - .5))).toFixed(3) + ')'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(A.px, A.py); ctx.lineTo(A.px + (B.px - A.px) * ks, A.py + (B.py - A.py) * ks); ctx.stroke();
          glow(A.px + (B.px - A.px) * ks, A.py + (B.py - A.py) * ks, 7, .9);
        }
        return;
      }
      fire = Math.max(0, fire - dt * 1.4); var br = .5 + .5 * Math.sin(t * 1.6);                    // el resultado
      glow(F[0], F[1], 28 + 6 * br + 14 * fire, (.34 + .12 * br + .35 * fire) * (tone === 'dark' ? 1 : .8));
      ctx.strokeStyle = 'rgba(' + GLOW + ',' + (.5 + .4 * fire).toFixed(3) + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(F[0], F[1], 9 + 2 * br, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(' + GLOW + ',.95)'; ctx.beginPath(); ctx.arc(F[0], F[1], 4.4 + 1.4 * fire, 0, Math.PI * 2); ctx.fill();
      for (i = rings.length - 1; i >= 0; i--) { var g = rings[i]; g.t += dt; var kr = g.t / 1.6; if (kr >= 1) { rings.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(' + GLOW + ',' + (.45 * (1 - kr)).toFixed(3) + ')'; ctx.lineWidth = 1.3 * (1 - kr) + .4; ctx.beginPath(); ctx.arc(F[0], F[1], 10 + 55 * kr, 0, Math.PI * 2); ctx.stroke(); }
    }
    size();
    if (REDUCED) { draw(9, 0); return; }
    var vis = false, raf = 0, lastT = 0, t0 = 0;
    function frame(now) {
      if (W.__quieto > performance.now() || lastT && now - lastT < (TOQUE ? 48 : 31)) { raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0; return; }   // (29 dic) 30 por segundo, 20 en táctil
      if (!t0) t0 = now; var dt = lastT ? Math.min((now - lastT) / 1000, .1) : 0; lastT = now;
      draw((now - t0) / 1000 + 5, dt);
      raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (!raf && vis && !D.hidden) { lastT = 0; raf = requestAnimationFrame(frame); } }
    var rt = 0; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (!raf) draw(T, 0); }, 150); });
    W.addEventListener('r3:layout', function () { size(); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec); else { vis = true; go(); }
    D.addEventListener('visibilitychange', go);
  }

  // Fondo de conexiones (Alejandro, 16 dic): red por capas, como una sinapsis. Muchas entradas a un lado; cada punto se une
  // a los dos más cercanos de la capa siguiente; las señales saltan de capa en capa, algunas se pierden y las que llegan
  // se juntan en un único punto (el resultado), que se ilumina. Un embudo de venta, en abstracto. Parallax al bajar.
  // Foco opcional por sección: data-net-focus="x,y" (0–1). Por defecto, 0.82,0.5.
  function netBgA(sec, tone) {
    if (!sec) return;
    var LINE = tone === 'dark' ? '80,190,240' : tone === 'mid' ? '45,160,215' : '0,114,163', DOT = tone === 'dark' ? '110,210,250' : tone === 'mid' ? '60,175,228' : '0,114,163', K = tone === 'dark' ? 1.5 : 1.35;
    var GLOW = tone === 'dark' ? '63,208,255' : '0,150,210';
    var fo = (sec.getAttribute('data-net-focus') || '0.82,0.5').split(','), FX = +fo[0] || .82, FY = +fo[1] || .5;
    var cv = D.createElement('canvas'); cv.className = 'net-bg'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
    var ctx = cv.getContext('2d'), w = 0, h = 0, lastW = 0, dpr = 1, nodes = [], edges = [], outs = [], pulses = [], rings = [], nextPulse = 0, last = null;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function build() {
      nodes = []; edges = []; outs = []; pulses = []; rings = [];
      var fx = FX * w, fy = FY * h, nL = Math.round(clamp(fx / 105, 5, 10)), C0 = Math.round(clamp(h / 52, 6, 16)), layers = [];
      for (var i = 0; i < nL; i++) {
        var u = i / (nL - 1), c = i === nL - 1 ? 1 : Math.max(2, Math.round(C0 * Math.pow(1 - u, 1.25))), L = [];
        var x0 = (-.01 * w) + (fx + .01 * w) * u, cy = h / 2 + (fy - h / 2) * u, sp = (h / 2 + 50) * Math.pow(1 - u, 1.1);
        for (var j = 0; j < c; j++) {
          var yy = c === 1 ? cy : cy - sp + 2 * sp * (j + .5) / c, jit = c === 1 ? 0 : sp / c * .55;
          var n = { ax: x0 + (i && i < nL - 1 ? rnd(-16, 16) : 0), ay: yy + rnd(-jit, jit), z: i === nL - 1 ? 1 : rnd(.6, 1), ph: rnd(0, 6.3), fire: 0, out: [], L: i, end: i === nL - 1 };
          nodes.push(n); L.push(n);
        }
        layers.push(L);
      }
      last = layers[nL - 1][0];
      function link(a, b) { var e = { a: a, b: b, bend: rnd(-.18, .18), heat: 0 }; edges.push(e); a.out.push(e); }
      for (i = 0; i < nL - 1; i++) {
        var A = layers[i], B = layers[i + 1], got = [];
        A.forEach(function (a) {
          var s = B.slice().sort(function (p, q) { return Math.abs(p.ay - a.ay) - Math.abs(q.ay - a.ay); });
          link(a, s[0]); got.push(s[0]); if (s[1] && Math.random() < .8) { link(a, s[1]); got.push(s[1]); }
        });
        B.forEach(function (b) { if (got.indexOf(b) < 0) { var s = A.slice().sort(function (p, q) { return Math.abs(p.ay - b.ay) - Math.abs(q.ay - b.ay); }); link(s[0], b); } });
      }
      for (i = 0; i < 3; i++) { var t = { ax: w + 40, ay: last.ay + (i - 1) * rnd(40, 90), z: 1, ph: 0, fire: 0, out: [], ghost: true }; var e = { a: last, b: t, bend: (i - 1) * .12, heat: 0, ghost: true }; outs.push(e); }
    }
    function size() {
      dpr = Math.min(W.devicePixelRatio || 1, TOQUE ? 1.25 : 1.5); var r = sec.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (nodes.length && Math.abs(w - lastW) < 2) return; lastW = w; build();
    }
    var OFF = 0, T = 0;
    function P(n) { if (n.ghost) return [n.ax, n.ay + OFF]; return [n.ax + Math.sin(T * .45 + n.ph) * 3, n.ay + Math.cos(T * .37 + n.ph) * 3 + OFF * (.55 + .45 * n.z)]; }
    function bez(e, k) {
      var a = P(e.a), b = P(e.b), mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * e.bend, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * e.bend, m = 1 - k;
      return [m * m * a[0] + 2 * m * k * mx + k * k * b[0], m * m * a[1] + 2 * m * k * my + k * k * b[1], a, b, mx, my];
    }
    function len(e) { var a = P(e.a), b = P(e.b); return Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])) * 1.05; }
    function send(e) { pulses.push({ e: e, t: 0, dur: Math.max(.35, len(e) / 150) }); }
    function edge(e, base) {
      var q = bez(e, 0), al = (base + e.heat * .45) * K;
      if (e.ghost) { var g = ctx.createLinearGradient(q[2][0], q[2][1], q[3][0], q[3][1]); g.addColorStop(0, 'rgba(' + LINE + ',' + (al * 1.4).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + LINE + ',0)'); ctx.strokeStyle = g; }
      else ctx.strokeStyle = 'rgba(' + LINE + ',' + Math.min(.9, al).toFixed(3) + ')';
      ctx.lineWidth = 1 + e.heat * .8; ctx.beginPath(); ctx.moveTo(q[2][0], q[2][1]); ctx.quadraticCurveTo(q[4], q[5], q[3][0], q[3][1]); ctx.stroke();
    }
    function glow(x, y, r, a) { var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + GLOW + ',' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + GLOW + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    function draw(t, dt) {
      var r = sec.getBoundingClientRect(); OFF = 0; T = t;   // (18 dic) sin parallax: la red no se desplaza al bajar
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var i, e, n, p;
      for (i = 0; i < edges.length; i++) { e = edges[i]; e.heat = Math.max(0, e.heat - dt * .9); edge(e, .13 + .1 * e.a.z * (e.a.L / 10)); }
      for (i = 0; i < outs.length; i++) { e = outs[i]; e.heat = Math.max(0, e.heat - dt * .9); edge(e, .2); }
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i]; n.fire = Math.max(0, n.fire - dt * 1.6); p = P(n);
        if (n.end) continue;
        if (n.fire > .02) glow(p[0], p[1], 6 + 10 * n.fire, .55 * n.fire);
        ctx.fillStyle = 'rgba(' + DOT + ',' + Math.min(1, (.42 + .5 * n.fire) * n.z * K).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(p[0], p[1], 1.4 + 1.5 * n.z + 1.2 * n.fire, 0, Math.PI * 2); ctx.fill();
      }
      if (last) {                                                                     // el resultado: siempre encendido, más al llegar una señal
        p = P(last); var br = .5 + .5 * Math.sin(t * 1.6);
        glow(p[0], p[1], 26 + 6 * br + 16 * last.fire, (.32 + .12 * br + .4 * last.fire) * (tone === 'dark' ? 1 : .8));
        ctx.strokeStyle = 'rgba(' + GLOW + ',' + (.5 + .4 * last.fire).toFixed(3) + ')'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p[0], p[1], 9 + 2 * br, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(' + GLOW + ',.95)'; ctx.beginPath(); ctx.arc(p[0], p[1], 4.2 + 1.5 * last.fire, 0, Math.PI * 2); ctx.fill();
        for (i = rings.length - 1; i >= 0; i--) { var g = rings[i]; g.t += dt; var k = g.t / 1.6; if (k >= 1) { rings.splice(i, 1); continue; }
          ctx.strokeStyle = 'rgba(' + GLOW + ',' + (.55 * (1 - k)).toFixed(3) + ')'; ctx.lineWidth = 1.5 * (1 - k) + .4; ctx.beginPath(); ctx.arc(p[0], p[1], 10 + 60 * k, 0, Math.PI * 2); ctx.stroke(); }
      }
      if (dt && t > nextPulse && nodes.length) {                                       // nuevas entradas, siempre por la primera capa
        var first = nodes.filter(function (m) { return m.L === 0; }), s0 = first[Math.floor(Math.random() * first.length)];
        s0.fire = 1; send(s0.out[Math.floor(Math.random() * s0.out.length)]); nextPulse = t + rnd(.22, .5);
      }
      for (i = pulses.length - 1; i >= 0; i--) {
        var q = pulses[i]; q.t += dt; var kk = q.t / q.dur;
        if (kk >= 1) {
          pulses.splice(i, 1); q.e.heat = 1; var b = q.e.b;
          if (q.e.ghost) continue;
          b.fire = 1;
          if (b.end) { rings.push({ t: 0 }); send(outs[Math.floor(Math.random() * outs.length)]); }
          else if (Math.random() < .8 && b.out.length) send(b.out[Math.floor(Math.random() * b.out.length)]);   // algunas se quedan por el camino
          continue;
        }
        for (var tr = 0; tr < 4; tr++) { var kt = Math.max(0, kk - tr * .035), pt = bez(q.e, kt); glow(pt[0], pt[1], 6 - tr, (.85 - tr * .2) * (q.e.ghost ? 1 - kk : 1)); }
      }
    }
    size();
    if (REDUCED) { draw(0, 0); return; }
    var vis = false, raf = 0, lastT = 0, t0 = 0;
    function frame(now) {
      if (W.__quieto > performance.now() || lastT && now - lastT < (TOQUE ? 48 : 31)) { raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0; return; }   // (29 dic) 30 por segundo, 20 en táctil
      if (!t0) t0 = now; var dt = lastT ? Math.min((now - lastT) / 1000, .1) : 0; lastT = now;
      draw((now - t0) / 1000, dt);
      raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (!raf && vis && !D.hidden) { lastT = 0; raf = requestAnimationFrame(frame); } }
    var rt = 0; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (!raf) draw(0, 0); }, 150); });
    W.addEventListener('r3:layout', function () { size(); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec); else { vis = true; go(); }
    D.addEventListener('visibilitychange', go);
  }

  // ------------------------------------------------------------------------------------------------ foto de cabecera con parallax
  // (Alejandro, 15 dic) <img data-parallax> dentro de una cabecera: al bajar, la foto baja más despacio que la página,
  // sin pasar del margen que le sobra a la foto (así nunca se ve un hueco).
  function parallaxBg() {
    return;                                                   // (Alejandro, 18 dic) sin efecto parallax: las fotos de fondo quedan quietas
    if (REDUCED) return;
    $$('img[data-parallax]').forEach(function (img) {
      var sec = img.parentNode, ticking = false;
      function set() {
        ticking = false;
        var r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > W.innerHeight) return;
        var slack = Math.max(0, (img.offsetHeight - sec.offsetHeight) / 2);
        img.style.setProperty('--py', clamp(-r.top * .3, -slack, slack).toFixed(1) + 'px');
      }
      function req() { if (!ticking) { ticking = true; W.requestAnimationFrame(set); } }
      W.addEventListener('scroll', req, { passive: true }); W.addEventListener('resize', req);
      if (img.complete) set(); else img.addEventListener('load', set);
    });
  }

  // ------------------------------------------------------------------------------------------------ Talleres · cuatro dinámicas
  // (Alejandro, 15 dic) al pasar el cursor se resalta la ficha (contorno azul + sonar); al hacer clic se queda fija
  // ------------------------------------------------------------------------------------------------ portada · la IA dentro del CRM (ejemplo que va cambiando)
  function aiWidget() {
    var root = $('[data-aiw]'); if (!root) return;
    var items = $$('.aiw-list li', root), kind = $('[data-aiw-kind]', root), txt = $('[data-aiw-text]', root), btn = $('[data-aiw-btn]', root), bars = $$('.aiw-bars i', root);
    var S = [
      { k: 'Sugerencia de respuesta', t: 'Te propongo una llamada de 15 minutos hoy a las 17:00 para verlo con tu equipo.', b: 'Revisar y enviar', h: [40, 62, 55, 80, 70, 92] },
      { k: 'Próxima tarea', t: 'Enviar la comparativa de opciones antes del jueves y llamar el viernes.', b: 'Crear tarea', h: [70, 45, 60, 38, 52, 46] },
      { k: 'Aviso al equipo', t: 'El contrato vence en 30 días: prepara la propuesta de renovación.', b: 'Programar aviso', h: [30, 48, 66, 72, 58, 40] },
      { k: 'Resumen para dirección', t: 'Esta semana, la mayoría de ventas se paran en la presentación.', b: 'Ver detalle', h: [88, 76, 34, 30, 26, 22] }
    ];
    var i = 0, timer = 0;
    function show(n, typed) {
      var s = S[n]; items.forEach(function (li, j) { li.classList.toggle('on', j === n); });
      bars.forEach(function (b, j) { b.style.height = s.h[j] + '%'; });
      root.classList.add('swap');
      setTimeout(function () { kind.textContent = s.k; btn.textContent = s.b; root.classList.remove('swap'); }, REDUCED ? 0 : 350);
      if (!typed) { txt.textContent = s.t; return; }
      var c = 0; txt.textContent = '';
      (function type() { c++; txt.textContent = s.t.slice(0, c); if (c < s.t.length) timer = setTimeout(type, 26 + Math.random() * 30); })();
    }
    if (REDUCED) { show(0, false); return; }
    var running = false;
    function loop() { show(i, true); i = (i + 1) % S.length; timer = setTimeout(loop, 5600); }
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (e.isIntersecting && !running) { running = true; loop(); }
        else if (!e.isIntersecting && running) { running = false; clearTimeout(timer); }
      }); }, { threshold: .2 }).observe(root);
    } else loop();
  }

  // ------------------------------------------------------------------------------------------------ portada · ¿Qué hacemos?: variante de la lista (?lista=a|b|c)
  function qhList() {
    var l = $('[data-qh-list]'); if (!l) return; var v = (location.search.match(/[?&]lista=([abc])\b/) || [])[1] || l.getAttribute('data-v') || 'a'; l.setAttribute('data-v', v);
  }

  // ------------------------------------------------------------------------------------------------ contacto · los formularios llegan a la pestaña «Clientes» de la Bitácora
  // (28 dic) Único envío de la web: solo al pulsar el botón, y solo a nuestra propia Bitácora. Devuelve una promesa; si falla, trae el texto para el visitante.
  W.enduranceLead = function (d) {
    var id = W.crypto && crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); });
    var MAL = 'No se ha podido enviar. Prueba otra vez en un momento o escríbenos a info@enduranceco.es.';
    var send = function () { return fetch('https://bitacora.enduranceco.es/api/publico/contacto', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: d.nombre, telefono: d.telefono || '', correo: d.correo, interes: d.interes || [], marcado: d.marcado || [], acepto: d.acepto === true, web: d.web || '', request_id: id }) }); };
    return send().catch(send).then(function (r) {
      if (r.ok) return true;
      return r.json().catch(function () { return {}; }).then(function (j) { throw new Error(r.status === 429 || (r.status === 400 && /^(correo|telefono)$/.test(j.field || '')) ? j.error || MAL : MAL); });
    }, function () { throw new Error(MAL); });
  };
  function leadForm() {
    var f = $('[data-lead-form]'); if (!f) return;
    var msg = $('.lf-msg', f);
    // (28 dic) temas elegidos y problemas marcados en Servicios: llegan en la dirección (?servicio=charla&pasa=c1.g3) y van con sus datos a «Clientes»
    var picks = $$('[data-mpicks] [data-servicio]'), dat = $('#pasa-datos'), P = {}, sel = [];
    if (dat) { try { P = JSON.parse(dat.textContent); } catch (e) { P = {}; } }
    var par = function (n) { return ((location.search.match(new RegExp('[?&]' + n + '=([a-z0-9.]+)')) || [])[1] || '').split('.').filter(Boolean); };
    if (picks.length) {
      var sv = par('servicio'); sel = par('pasa').filter(function (c, i, a) { return Object.prototype.hasOwnProperty.call(P, c) && a.indexOf(c) === i; });
      picks.forEach(function (b) {
        if (sv.indexOf(b.dataset.servicio) >= 0) b.setAttribute('aria-pressed', 'true');
        b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
      });
    }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      $$('input:not(.hp)', f).forEach(function (i) { var ok = i.checkValidity() && (i.type === 'checkbox' || i.value.trim() !== ''); i.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = i; });
      if (bad) { msg.className = 'lf-msg is-err'; msg.textContent = bad.type === 'checkbox' ? 'Para contactarte necesitamos que aceptes la política de privacidad.' : 'Revisa el campo marcado, por favor.'; bad.focus(); return; }
      var v = function (n) { return f.elements[n].value.trim(); };
      var btn = $('[type="submit"]', f); if (btn.disabled) return; btn.disabled = true; msg.className = 'lf-msg'; msg.textContent = 'Enviando…';
      W.enduranceLead({ nombre: v('nombre'), telefono: v('telefono'), correo: v('correo'), acepto: f.elements.acepto.checked, web: f.elements.web ? f.elements.web.value : '',
        interes: picks.length ? picks.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.dataset.servicio; }) : (f.dataset.interes ? [f.dataset.interes] : []),
        marcado: sel.map(function (c) { return P[c][0] + ': ' + P[c][1]; }) }).then(function () {
        msg.className = 'lf-msg is-ok'; msg.textContent = '¡Gracias, ' + v('nombre').split(' ')[0] + '! Ya tenemos tus datos. Te contactamos muy pronto.'; f.reset();
      }, function (er) { msg.className = 'lf-msg is-err'; msg.textContent = er.message; }).then(function () { btn.disabled = false; });
    });
    $$('input', f).forEach(function (i) { i.addEventListener('input', function () { i.removeAttribute('aria-invalid'); }); });
  }

  // ------------------------------------------------------------------------------------------------ boot
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(heroIntro); else heroIntro();
  $$('[data-tabs]').forEach(function (t) { tabs(t); });
  $$('.mnav nav a').forEach(function (a) { var h = a.getAttribute('href') || ''; if (h.charAt(0) === '/' && h.length > 1 && location.pathname.indexOf(h) === 0) a.setAttribute('aria-current', 'page'); });   /* (19 dic) menú móvil: página actual */
  (function () {   /* (23 dic) vídeos del CRM en portátil y móvil: se cargan y reproducen solo a la vista; sin movimiento, se queda el cartel */
    var v = $$('.crm-ia-dev video[data-src]'); if (!v.length || !('IntersectionObserver' in W) || REDUCED || /[?&]still=1/.test(location.search)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var x = e.target; if (e.isIntersecting) { if (!x.getAttribute('src')) x.src = x.dataset.src; var p = x.play(); if (p && p.catch) p.catch(function () {}); } else x.pause(); }); }, { threshold: .15 });
    v.forEach(function (x) { io.observe(x); });
  })();
  quienEres(); if (!$('#duo')) netBg($('#para-quien'), 'light'); netBg($('#como-funciona'), 'dark'); if (D.body.classList.contains('p-index')) { if ($('#duo')) { netBg($('#como'), 'mid'); }   /* (19 dic) la red de líneas, solo en «De la primera señal…»; «¿Quién eres?» se queda con la ola de puntos */ else netBg($('#como'), 'light'); netBg($('#inicio'), 'dark'); } aiWidget(); qhList(); leadForm(); if (D.body.classList.contains('p-contacto')) netBg($('#hablamos'), 'light'); $$('[data-net-bg]').forEach(function (s) { netBg(s, s.getAttribute('data-net-bg')); }); parallaxBg(); crmTour(); comoFunciona(); metodo(); ruler(); reveal(); echo();
  // ------------------------------------------------------------------------------------------------ portada: el barco emerge de la franja blanca (Alejandro, 29 dic)
  // La franja hace de superficie del agua: sube en ondas que salen del casco, salpica al romper la proa y se calma; después, un oleaje leve junto al casco.
  (function () {
    var img = $('#inicio .hero-ship'), hero = $('#inicio'); if (!img || !H.classList.contains('barco-espera')) return;
    W.barcoListo = true;
    var cv = D.createElement('canvas'); cv.className = 'hero-agua'; cv.setAttribute('aria-hidden', 'true'); hero.appendChild(cv);
    var c = cv.getContext('2d'), w = 0, h = 0, cx = 0, sw = 0, t0 = 0, last = 0, raf = 0, vis = false, ver = false, cargado = false, gotas = [], FIN = 6500, lanzadas = 0;
    // Sube como antes y, sin pararse, se endereza en un vaivén que se amortigua hasta quedar en el balanceo de reposo (suma de curvas suaves: ningún tramo empieza ni acaba en seco)
    var SUBE = 2.3, ASIENTA = 9.8, VUELTA = 7;
    function bez(u) { var a = 0, b = 1, t = u, i; for (i = 0; i < 22; i++) { t = (a + b) / 2; if (3 * (1 - t) * (1 - t) * t * .36 + 3 * (1 - t) * t * t * .36 + t * t * t < u) a = t; else b = t; } return 3 * (1 - t) * (1 - t) * t * .12 + 3 * (1 - t) * t * t + t * t * t; }
    function s5(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * v * (v * (v * 6 - 15) + 10); }
    function pose(t) {
      var b = bez(Math.min(1, t / SUBE)), am = s5(1.6, 2.1, t) * Math.exp(-Math.max(0, t - 2) / 2.6) * (1 - s5(6.5, ASIENTA, t)), f = s5(2.6, 7, t), q = 6.2832 * t / VUELTA, o = 6.2832 / 3.87;
      return { y: 104 - 99 * b - 3 * s5(1.9, 5.17, t) + am * 2.2 * (1 - Math.cos(o * (t - 2.4))) + f * .5 * Math.sin(q), r: -17 + 10 * b + 7.1 * s5(1.31, 5.17, t) + am * 2.4 * Math.sin(o * (t - 2.8)) + f * .6 * Math.sin(q - .9) };
    }
    function pasos(a, b) { var k = [], n = Math.round((b - a) * 24), i, p; for (i = 0; i <= n; i++) { p = pose(a + (b - a) * i / n); k.push({ transform: 'translateY(' + p.y.toFixed(3) + '%) rotate(' + p.r.toFixed(3) + 'deg)' }); } return k; }
    function navega() { img.animate(pasos(0, ASIENTA), { duration: ASIENTA * 1000, fill: 'both' }); img.animate(pasos(ASIENTA, ASIENTA + VUELTA), { duration: VUELTA * 1000, delay: ASIENTA * 1000, iterations: Infinity }); }
    function mide() { var d = Math.min(W.devicePixelRatio || 1, TOQUE ? 1.5 : 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0); sw = img.offsetWidth; cx = img.offsetLeft + sw * .44; }
    function ss(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
    // altura de la superficie en x (px sobre la franja), en el segundo s
    function ola(x, s) {
      var d = Math.abs(x - cx), R = sw * .3, k = sw / 560;
      var joroba = 46 * k * ss(0, .45, s) * (1 - ss(.5, 1.5, s)) * Math.exp(-Math.pow(d / (R * 1.15), 2));             // el agua se abomba antes de romper
      var frente = (s - .5) * sw * .62, y = 0;                                                                          // tren de ondas que se aleja del casco
      if (s > .5) { var q = (d - frente) / (sw * .3); y = 24 * k * Math.exp(-q * q) * Math.exp(-(s - .5) * .62) * (1 + Math.cos((d - frente) / (sw * .052))) * .5; }
      var golpe = 11 * k * ss(1.7, 2.7, s) * (1 - ss(2.7, 4.6, s)) * Math.exp(-Math.pow((d - R * .9) / (R * .5), 2));       // la proa se asienta
      var calma = ss(1.2, 3.2, s) * Math.exp(-Math.pow(d / (R * 1.5), 2)) * k * (7 + 3.2 * Math.sin(x / (34 * k) - s * 1.5) + 2.2 * Math.sin(x / (19 * k) + s * 1.1));
      return joroba + y + golpe + calma;
    }
    function salpica(n, x, fuerza) { for (var i = 0; i < n; i++) { var l = Math.random() < .5 ? -1 : 1, k = sw / 560; gotas.push({ x: x + l * sw * (.05 + Math.random() * .2), y: 6, vx: l * (30 + Math.random() * 150) * k, vy: (150 + Math.random() * 210) * k * fuerza, r: (1.1 + Math.random() * 2.2) * Math.max(.75, k), a: Math.random() < .3 }); } }
    function pinta(now) {
      raf = 0; if (!vis || D.hidden) return;
      var s = (now - t0) / 1350, dt = Math.min(.05, (now - last) / 1000);
      if (now - t0 > FIN && now - last < (TOQUE ? 48 : 31)) { raf = requestAnimationFrame(pinta); return; }              // en calma, a 30 (20 en táctil)
      last = now; c.clearRect(0, 0, w, h);
      if (!lanzadas && s > .34) { lanzadas = 1; salpica(TOQUE ? 26 : 46, cx, 1); }
      // estela cian detrás del agua y agua blanca delante del casco
      [['rgba(63,208,255,.5)', 1.14, .05], ['#fff', 1, 0]].forEach(function (m) {
        c.beginPath(); c.moveTo(0, h);
        for (var x = 0; x <= w + 4; x += 4) { var y = ola(x, Math.max(0, s - m[2])) * m[1]; c.lineTo(x, h - y); }
        c.lineTo(w, h); c.closePath(); c.fillStyle = m[0]; c.fill();
      });
      gotas = gotas.filter(function (g) { g.x += g.vx * dt; g.vy -= 430 * dt; g.y += g.vy * dt; if (g.y < 0) return false; c.beginPath(); c.arc(g.x, h - g.y, g.r, 0, 6.2832); c.fillStyle = g.a ? '#3FD0FF' : '#fff'; c.fill(); return true; });
      raf = requestAnimationFrame(pinta);
    }
    function corre() { if (ver && cargado && !t0) { mide(); t0 = last = performance.now(); H.classList.remove('barco-espera'); img.classList.add('emerge'); navega(); } if (t0 && vis && !D.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(pinta); } }
    new IntersectionObserver(function (e) { var u = e[e.length - 1]; vis = u.isIntersecting; if (u.intersectionRatio >= .6) ver = true; corre(); }, { threshold: [0, .1, .6] }).observe(cv);
    function listo() { if (cargado) return; cargado = true; setTimeout(corre, 300);
      setTimeout(function () { if (hero.getBoundingClientRect().top + img.offsetTop < W.innerHeight) { ver = true; corre(); } }, 1400); }   // pantallas bajas: si asoma el hueco del barco, sale igual
    if (img.complete) listo(); else { img.addEventListener('load', listo); img.addEventListener('error', listo); setTimeout(listo, 6000); }
    W.addEventListener('resize', function () { if (t0) mide(); }); D.addEventListener('visibilitychange', corre);
  })();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { W.dispatchEvent(new Event('resize')); });
  if (REDUCED) { var w0 = $('[data-cy-word]'); if (w0) w0.textContent = 'talleres a dos voces'; }
})();
