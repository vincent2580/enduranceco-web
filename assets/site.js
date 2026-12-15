/* enduranceco.es — site.js v3 (portada ronda 3, nota de Alejandro, 12 dic 2026; también sirve a las páginas interiores). Plain JS, sin librerías ni peticiones externas, nada guardado en el navegador.
   Basado en /assets/site.js (v2). ?still=1 o prefers-reduced-motion → html.still: todo visible, sin animaciones, sin fijar secciones. */
(function () {
  'use strict';
  // ¿Quién eres?: al pasar el cursor por una ficha, 'reveal' = en la ficha señalada la imagen sube arriba y debajo aparece lo que ofrecemos (Vincent, 13 dic);
  // 'self' = se da la vuelta la señalada; 'others' = se dan la vuelta las OTRAS dos (versión anterior).
  // 'none' (Alejandro, 14 dic): sin resumen al pasar el cursor; un sonar invita a elegir y la ficha elegida abre el recuadro de abajo.
  var FLIP_MODE = 'none';

  var D = document, H = D.documentElement, W = window;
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
    tabs(root, function (b) { root.setAttribute('data-chosen', b.getAttribute('data-k')); });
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
    var N = items.length, OBJ = 5, pinned = false, s = 0, sScene = 0, pinH = 0, Dist = 0, lastNow = -1;
    function layout() {
      var vw = W.innerWidth, vh = W.innerHeight, off = bars();
      pinH = vh - off;
      var want = !REDUCED && vw > 1060 && vh >= 640;
      sec.classList.toggle('pinned', want);
      if (want && content.offsetHeight > pinH) want = false;
      sec.classList.toggle('pinned', want);
      pinned = want;
      if (pinned) { Dist = Math.round((N - 1) * .26 * vh); track.style.setProperty('--track-h', (pinH + Dist) + 'px'); }
      else track.style.removeProperty('--track-h');
      sizeCanvas(); update();
    }
    // posición del ancla «Objeciones» (regleta 62) y punto de llegada al pulsarla
    function placeAnchor() {
      var vh = W.innerHeight, off = bars();
      if (pinned) anchor.style.top = ((OBJ - .3) / (N - 1) * Dist + .3 * (vh - off)) + 'px';
      else anchor.style.top = (items[OBJ].getBoundingClientRect().top - track.getBoundingClientRect().top) + 'px';
    }
    anchor._goto = function () {
      var off = bars(), tTop = track.getBoundingClientRect().top + W.scrollY;
      if (pinned) return tTop - off + (OBJ + .15) / (N - 1) * Dist;
      return items[OBJ].getBoundingClientRect().top + W.scrollY - W.innerHeight * .55;
    };
    function compute() {
      if (REDUCED) return N - 1;
      if (pinned) { var r = track.getBoundingClientRect(); return clamp((bars() - r.top) / Math.max(1, Dist), 0, 1) * (N - 1); }
      var lineY = W.innerHeight * .62, tops = items.map(function (li) { return li.getBoundingClientRect().top; });
      if (tops[0] > lineY) return clamp(-(tops[0] - lineY) / 400, -1, 0);
      var k = 0; for (var j = 0; j < N; j++) if (tops[j] <= lineY) k = j;
      if (k >= N - 1) return N - 1;
      return k + clamp((lineY - tops[k]) / Math.max(1, tops[k + 1] - tops[k]), 0, 1);
    }
    function update() {
      s = compute(); placeAnchor();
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
    var ctx = cv.getContext('2d'), dpr = 1, CW = 0, CH = 0, small = false, t0 = performance.now(), flash = 0, nextFlash = 2;
    var STARS = []; for (var q = 0; q < 70; q++) STARS.push([Math.random(), Math.random() * .42, Math.random() * 6.28, .5 + Math.random()]);
    var DROPS = []; for (var q2 = 0; q2 < 140; q2++) DROPS.push([Math.random(), Math.random(), .7 + Math.random() * .6]);
    var CLOUDS = []; for (var q3 = 0; q3 < 9; q3++) CLOUDS.push([Math.random(), .04 + Math.random() * .22, .12 + Math.random() * .16, Math.random()]);
    function sizeCanvas() {
      var r = cv.getBoundingClientRect(); small = r.width < 760;
      dpr = Math.min(W.devicePixelRatio || 1, small ? 1.5 : 2);
      CW = Math.max(1, r.width); CH = Math.max(1, r.height);
      cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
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
        g.addColorStop(0, 'rgba(190,235,255,' + (.35 * clear) + ')'); g.addColorStop(1, 'rgba(63,208,255,0)');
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
            var cg = ctx.createRadialGradient(px, py, 0, px, py, pr); cg.addColorStop(0, 'rgba(46,62,92,.55)'); cg.addColorStop(1, 'rgba(46,62,92,0)');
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
      ctx.globalAlpha = .35 + .2 * clear; ctx.strokeStyle = 'rgba(160,215,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(CW, y0); ctx.stroke();
      // barco e iceberg: posición en el mar (tt = profundidad 0 lejos → 1 cerca)
      var dodge = sstep(4.35, 4.95, sv) * (1 - sstep(5.55, 6.3, sv));
      var shipTT = .34 + .2 * dodge, shipX = CW * (small ? .7 : .76) - CW * .05 * dodge;
      var iceOn = sv > 3.8 && sv < 6.8, iceP = clamp((sv - 3.8) / 3, 0, 1), iceTT = .34, iceX = CW * (1.15 - .95 * iceP);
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
    function go() { if (!raf && vis && !D.hidden && !REDUCED) { last = 0; raf = requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec); else { vis = true; }
    D.addEventListener('visibilitychange', go);
    layout(); sScene = Math.max(0, s); drawScene(0); go();
    W.__metodo = function () { return { pinned: pinned, s: s, now: lastNow, fill: mj.style.getPropertyValue('--fill') }; };
  }

  // ------------------------------------------------------------------------------------------------ portada: barco rompiendo el hielo
  // (Alejandro, 15 dic) La misma foto, dibujada en un canvas: la cámara se acerca y se mece despacio, el barco rompe el hielo
  // (trozos, salpicaduras y grietas que salen de la proa) y la foto baja más despacio que la página al hacer scroll (parallax).
  // Con ?still=1 o movimiento reducido se queda la foto quieta (<img>).
  function heroShip() {
    var sec = $('.hero-foto'), img = sec && $('.hero-photo', sec); if (!sec || !img || REDUCED) return;
    var cv = D.createElement('canvas'); cv.className = 'hero-canvas'; cv.setAttribute('aria-hidden', 'true');
    img.parentNode.insertBefore(cv, img.nextSibling);
    var ctx = cv.getContext('2d'), im = new Image(), ready = false;
    var BOW = { x: 1000, y: 598 }, IW = 1280, IH = 853;          // proa en píxeles de la foto (1280 × 853)
    var cw = 0, ch = 0, dpr = 1, mob = false, P = .25, parts = [], cracks = [], nextCrack = 0, nextChunk = 0;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function size() {
      dpr = Math.min(W.devicePixelRatio || 1, 2); var r = sec.getBoundingClientRect();
      cw = Math.round(r.width * dpr); ch = Math.round(r.height * dpr); cv.width = cw; cv.height = ch;
      mob = r.width <= 760; P = mob ? .12 : .25;
    }
    function chunk(burst) {
      var n = Math.floor(rnd(4, 7)), pts = [], rr = rnd(2.2, burst ? 7 : 4.5);
      for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + rnd(-.3, .3), d = rr * rnd(.6, 1.1); pts.push([Math.cos(a) * d, Math.sin(a) * d * .55]); }
      parts.push({ k: 'c', x: BOW.x + rnd(-14, 10), y: BOW.y + rnd(-4, 4), vx: rnd(8, 46), vy: rnd(-34, -8), g: rnd(70, 110), floor: BOW.y + rnd(4, 34),
        rot: rnd(0, 6), vr: rnd(-2, 2), pts: pts, life: 0, max: rnd(3.5, 6), shade: rnd(.75, 1) });
    }
    function spray() {
      parts.push({ k: 's', x: BOW.x + rnd(-10, 12), y: BOW.y + rnd(-6, 2), vx: rnd(-6, 30), vy: rnd(-40, -14), g: 26, life: 0, max: rnd(.9, 1.8), r: rnd(.5, 1.4) });
    }
    function crack() {
      var pts = [[BOW.x + rnd(-6, 6), BOW.y + rnd(2, 6)]], a = rnd(-.15, .75), x = pts[0][0], y = pts[0][1], L = rnd(70, 190);
      for (var d = 0; d < L; d += rnd(8, 16)) { a += rnd(-.35, .35); x += Math.cos(a) * 12; y += Math.sin(a) * 4.5; pts.push([x, y]); }
      cracks.push({ pts: pts, life: 0, grow: rnd(.5, .9), max: rnd(2.5, 4) });
    }
    function draw(t, dt) {
      var sy = Math.min(Math.max(W.scrollY || 0, 0), ch / dpr) * dpr;
      var zoom = 1.06 + .03 * (.5 - .5 * Math.cos(t * .16));                          // la cámara se acerca y se aleja muy despacio
      var fx = mob ? .7 : .62, fy = mob ? .5 : .55;
      var s = Math.max(cw / IW, ch * (1 + P) / IH) * zoom;
      var ox = (cw - IW * s) * fx + Math.sin(t * .11) * cw * .012;
      var oy = (ch * (1 + P) - IH * s) * fy - ch * P + sy * P;                     // parallax: la foto baja más despacio que la página
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, ch);
      ctx.translate(cw / 2, ch / 2); ctx.rotate(Math.sin(t * .9) * .0022); ctx.translate(-cw / 2, -ch / 2 + Math.sin(t * 1.1) * 1.6 * dpr);
      ctx.transform(s, 0, 0, s, ox, oy);
      ctx.drawImage(im, 0, 0, IW, IH);
      // grietas en el hielo delante de la proa
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (var c = cracks.length - 1; c >= 0; c--) {
        var k = cracks[c]; k.life += dt; if (k.life > k.max) { cracks.splice(c, 1); continue; }
        var grow = Math.min(1, k.life / k.grow), fade = 1 - Math.max(0, (k.life - k.max * .55) / (k.max * .45)), m = Math.max(2, Math.round(k.pts.length * grow));
        ctx.beginPath(); ctx.moveTo(k.pts[0][0], k.pts[0][1]); for (var i = 1; i < m; i++) ctx.lineTo(k.pts[i][0], k.pts[i][1]);
        ctx.strokeStyle = 'rgba(20,38,62,' + (.6 * fade) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
        ctx.strokeStyle = 'rgba(200,220,240,' + (.28 * fade) + ')'; ctx.lineWidth = .4; ctx.stroke();
      }
      // trozos de hielo y salpicaduras
      for (var p = parts.length - 1; p >= 0; p--) {
        var q = parts[p]; q.life += dt; if (q.life > q.max) { parts.splice(p, 1); continue; }
        var a = 1 - Math.max(0, (q.life - q.max * .6) / (q.max * .4));
        if (q.k === 'c') {
          if (q.y < q.floor) { q.vy += q.g * dt; } else { q.y = q.floor; q.vy = 0; q.vx *= (1 - 1.6 * dt); q.vr *= (1 - 2 * dt); }
          q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt;
          ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.beginPath(); ctx.moveTo(q.pts[0][0], q.pts[0][1]);
          for (var j = 1; j < q.pts.length; j++) ctx.lineTo(q.pts[j][0], q.pts[j][1]); ctx.closePath();
          var l = Math.round(150 + 55 * q.shade); ctx.fillStyle = 'rgba(' + (l - 14) + ',' + (l - 2) + ',' + Math.min(255, l + 22) + ',' + (.92 * a) + ')'; ctx.fill();
          ctx.strokeStyle = 'rgba(40,62,92,' + (.7 * a) + ')'; ctx.lineWidth = .6; ctx.stroke(); ctx.restore();
        } else {
          q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
          ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(215,230,245,' + (.45 * a) + ')'; ctx.fill();
        }
      }
      if (t > nextChunk) { var burst = Math.random() < .2; for (var b = 0; b < (burst ? 5 : 1); b++) chunk(burst); for (var e = 0; e < (burst ? 6 : 1); e++) spray(); nextChunk = t + rnd(.16, .5); }
      if (t > nextCrack) { crack(); nextCrack = t + rnd(1.6, 3.2); }
    }
    var vis = true, raf = 0, last = 0, t0 = 0;
    function frame(now) {
      if (!t0) t0 = now; var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
      draw((now - t0) / 1000, dt);
      raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (ready && !raf && vis && !D.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    im.onload = function () { ready = true; size(); sec.classList.add('has-canvas'); go(); };
    im.src = img.getAttribute('data-full') || img.src;
    W.addEventListener('resize', function () { if (ready) size(); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec);
    D.addEventListener('visibilitychange', go);
  }

  // ------------------------------------------------------------------------------------------------ ¿Quién eres?: fondo de conexiones
  // (Alejandro, 15 dic) Puntos que se mueven despacio y se unen cuando se acercan; de vez en cuando un pulso recorre una conexión.
  // Tres profundidades: al hacer scroll, los puntos cercanos se desplazan más que los lejanos (parallax).
  function netBg() {
    var sec = $('#para-quien'); if (!sec) return;
    var cv = D.createElement('canvas'); cv.className = 'net-bg'; cv.setAttribute('aria-hidden', 'true'); sec.insertBefore(cv, sec.firstChild);
    var ctx = cv.getContext('2d'), w = 0, h = 0, lastW = 0, dpr = 1, nodes = [], pulses = [], nextPulse = 0, EXTRA = 260;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function size() {
      dpr = Math.min(W.devicePixelRatio || 1, 2); var r = sec.getBoundingClientRect(); w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (nodes.length && Math.abs(w - lastW) < 2) return; lastW = w;            // solo cambia el alto (se abre un recuadro): se quedan los mismos puntos
      var n = Math.round(clamp(w * (h + EXTRA) / 11000, 34, 130)); nodes = [];
      for (var i = 0; i < n; i++) { var z = [.45, .7, 1][i % 3]; nodes.push({ x: rnd(0, w), y: rnd(-EXTRA / 2, h + EXTRA / 2), z: z, vx: rnd(-6, 6) * z, vy: rnd(-4, 4) * z, ph: rnd(0, 6.3) }); }
    }
    function pos(n, off) { return [n.x, n.y + off * n.z]; }
    function draw(t, dt) {
      var r = sec.getBoundingClientRect(), off = (r.top + r.height / 2 - W.innerHeight / 2) * .22;   // parallax por profundidad
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var i, j, a, b, P = [];
      for (i = 0; i < nodes.length; i++) {
        var n = nodes[i]; n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -EXTRA / 2) n.y = h + EXTRA / 2; else if (n.y > h + EXTRA / 2) n.y = -EXTRA / 2;
        P.push(pos(n, off));
      }
      var links = [];
      for (i = 0; i < nodes.length; i++) for (j = i + 1; j < nodes.length; j++) {
        if (nodes[i].z !== nodes[j].z) continue;
        var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.sqrt(dx * dx + dy * dy), max = 175 * nodes[i].z;
        if (d < max) { a = (1 - d / max) * .42 * nodes[i].z; links.push([i, j]);
          ctx.strokeStyle = 'rgba(0,114,163,' + a.toFixed(3) + ')'; ctx.lineWidth = .9 * nodes[i].z; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke(); }
      }
      for (i = 0; i < nodes.length; i++) {
        var z = nodes[i].z, tw = .55 + .45 * Math.sin(t * 1.4 + nodes[i].ph);
        ctx.fillStyle = 'rgba(0,114,163,' + ((.25 + .35 * tw) * z).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(P[i][0], P[i][1], 1.1 + 1.6 * z, 0, Math.PI * 2); ctx.fill();
      }
      if (t > nextPulse && links.length) { var L = links[Math.floor(Math.random() * links.length)]; pulses.push({ a: L[0], b: L[1], t: 0, dur: rnd(.9, 1.6) }); nextPulse = t + rnd(.12, .4); }
      for (i = pulses.length - 1; i >= 0; i--) {
        var q = pulses[i]; q.t += dt; var k = q.t / q.dur; if (k >= 1) { pulses.splice(i, 1); continue; }
        a = P[q.a]; b = P[q.b]; var x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, zz = nodes[q.a].z;
        var g = ctx.createRadialGradient(x, y, 0, x, y, 7 * zz); g.addColorStop(0, 'rgba(63,208,255,' + (.9 * zz) + ')'); g.addColorStop(1, 'rgba(63,208,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 7 * zz, 0, Math.PI * 2); ctx.fill();
      }
    }
    size();
    if (REDUCED) { draw(0, 0); return; }
    var vis = false, raf = 0, last = 0, t0 = 0;
    function frame(now) {
      if (!t0) t0 = now; var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
      draw((now - t0) / 1000, dt);
      raf = vis && !D.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (!raf && vis && !D.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    var rt = 0; W.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); if (!raf) draw(0, 0); }, 150); });
    W.addEventListener('r3:layout', function () { size(); });
    if ('IntersectionObserver' in W) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(sec); else { vis = true; go(); }
    D.addEventListener('visibilitychange', go);
  }

  // ------------------------------------------------------------------------------------------------ boot
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(heroIntro); else heroIntro();
  $$('[data-tabs]').forEach(function (t) { tabs(t); });
  quienEres(); heroShip(); netBg(); crmTour(); comoFunciona(); metodo(); ruler(); reveal(); echo();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { W.dispatchEvent(new Event('resize')); });
  if (REDUCED) { var w0 = $('[data-cy-word]'); if (w0) w0.textContent = 'talleres a dos voces'; }
})();
