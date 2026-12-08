/* enduranceco.es — v2 interactivo. Plain JS, Web Animations API, SMIL signals and one canvas; no libraries, no external requests,
   nothing stored in the browser. ?still=1 or prefers-reduced-motion → static, complete layout and instant scrolling. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, W = window;
  var STILL = /[?&]still=1/.test(location.search);
  var REDUCED = STILL || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (REDUCED) H.classList.add('still');
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function anim(el, kf, o) { if (!el || !el.animate || REDUCED) return null; return el.animate(kf, Object.assign({ fill: 'both', easing: 'cubic-bezier(.16,1,.3,1)' }, o)); }

  // ------------------------------------------------------------------------------------------------ top bar shadow
  var topbar = $('.topbar');
  function onTop() { if (topbar) topbar.classList.toggle('scrolled', W.scrollY > 6); }
  W.addEventListener('scroll', onTop, { passive: true }); onTop();

  // ------------------------------------------------------------------------------------------------ hero: Proa sweep + data layer (presentation v20.1)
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
    $$('.ht-line > span').forEach(function (s, i) { anim(s, [{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 1000, delay: 300 + i * 140 }); });
    var seq = ['.hero-copy .eyebrow', '.hero-copy .sub-slogan', '.hero-copy .lead', '.cycler', '.hero-cta', '.hero-copy .chips', '.peek-taller', '.peek-crm'];
    seq.forEach(function (sel, i) { anim($(sel), [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 200 + i * 130 }); });
    setTimeout(function () {
      signals();
      if (core) anim(core, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 2600, iterations: Infinity, easing: 'ease-in-out', fill: 'none' });
      startCycler();
    }, 2200);
  }

  // ------------------------------------------------------------------------------------------------ rotating subtitles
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

  // ------------------------------------------------------------------------------------------------ the 0/100 ruler: live scroll-spy
  // Rule (also used by the QA): the activation line sits at header + 30 % of the space below it. The active step is the last
  // section whose top is above the line; at the very bottom of the page the last step is active. The prow glides continuously
  // between steps (interpolated by how far the line has travelled through the section), the fill follows, the counter counts.
  function ruler() {
    var nav = $('[data-ruler]'); if (!nav) return;
    var links = $$('[data-ruler] a[data-target]');
    var steps = links.map(function (a) { return { a: a, li: a.parentNode, p: +a.getAttribute('data-p'), el: D.getElementById(a.getAttribute('data-target')), sub: a.getAttribute('data-sub') || a.textContent }; })
      .filter(function (s) { return s.el; });
    if (!steps.length) return;
    var fill = $('.ruler-fill', nav), prow = $('.ruler-prow', nav), num = $('[data-rnum]', nav), now = $('[data-rnow]', nav), track = $('.ruler-track', nav);
    var cur = -1, shown = -1, lock = null;
    function offset() { return (topbar ? topbar.getBoundingClientRect().height : 0) + nav.getBoundingClientRect().height; }
    function line() { var o = offset(); return W.scrollY + o + (W.innerHeight - o) * 0.3; }
    function compute() {
      var y = line(), docH = H.scrollHeight, bottom = W.scrollY + W.innerHeight >= docH - 2;
      var tops = steps.map(function (s) { return s.el.getBoundingClientRect().top + W.scrollY; });
      var i = 0; for (var k = 0; k < tops.length; k++) if (tops[k] <= y) i = k;
      var pos = steps[i].p;
      if (i < steps.length - 1) { var f = Math.max(0, Math.min(1, (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]))); pos = steps[i].p + f * (steps[i + 1].p - steps[i].p); }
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
    function req() { update(); }
    W.addEventListener('scroll', req, { passive: true }); W.addEventListener('resize', req);
    if ('onscrollend' in W) W.addEventListener('scrollend', req);
    if (W.ResizeObserver) new ResizeObserver(req).observe(D.body);
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { W.addEventListener(ev, function (e) { if (ev === 'keydown' && (e.key === 'Enter' || e.key === ' ')) return; lock = null; }, { passive: true }); });
    links.forEach(function (a, k) {
      a.addEventListener('click', function (e) {
        var s = steps.filter(function (x) { return x.a === a; })[0]; if (!s) return;
        e.preventDefault();
        var y = s.el.getBoundingClientRect().top + W.scrollY - offset() - 8;
        lock = steps.indexOf(s);
        W.scrollTo({ top: Math.max(0, y), behavior: REDUCED ? 'auto' : 'smooth' });
        if (history.replaceState) history.replaceState(null, '', '#' + s.el.id);
        set(compute());
        s.el.setAttribute('tabindex', '-1'); s.el.focus({ preventScroll: true });
      });
    });
    // window.__ruler: read-only hook for the QA (active step id + position), no side effects
    W.__ruler = function () { var st = compute(); return { active: steps[st.i].el.id, pos: st.pos, shown: nav.getAttribute('data-active') }; };
    W.__rulerUnlock = function () { lock = null; };
    update();
  }

  // ------------------------------------------------------------------------------------------------ «¿Quién eres?» tabs + racha switch (real, keyboard: arrows/Home/End)
  function tabs(root, onChange) {
    var btns = $$('[role="tab"]', root);
    function sel(b, focus) {
      btns.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
        var p = D.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) b.focus();
      if (onChange) onChange(b);
      var p = D.getElementById(b.getAttribute('aria-controls'));
      if (p && !REDUCED) anim(p, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, fill: 'none' });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(b, false); });
      b.addEventListener('keydown', function (e) {
        var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], n = null;
        if (k) n = btns[(i + k + btns.length) % btns.length]; else if (e.key === 'Home') n = btns[0]; else if (e.key === 'End') n = btns[btns.length - 1];
        if (n) { e.preventDefault(); sel(n, true); }
      });
    });
  }
  $$('[data-tabs]').forEach(function (t) { tabs(t); });
  $$('[data-switch]').forEach(function (t) {
    var art = $('[data-racha-art]');
    tabs(t, function (b) { if (art && b.getAttribute('data-img')) art.style.backgroundImage = 'url(' + b.getAttribute('data-img') + ')'; });
  });

  // ------------------------------------------------------------------------------------------------ icon animations when cards enter (presentation «verbs»)
  function reveal() {
    var els = $$('[data-reveal]');
    if (!('IntersectionObserver' in W) || REDUCED) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .2 });
    els.forEach(function (e) { io.observe(e); });
  }

  // ------------------------------------------------------------------------------------------------ «Juntos»: scroll-driven stages + particles (presentation v20.2)
  function juntos() {
    var stage = $('[data-jstage]'), cv = $('[data-jcanvas]'); if (!stage || !cv) return;
    var steps = $$('.j-step'), prog = $$('.j-progress li');
    var cur = -1, P = null;
    function setStage(n) {
      if (n === cur) return; cur = n;
      stage.setAttribute('data-stage', String(n));
      steps.forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-step') === n); });
      prog.forEach(function (p) { p.classList.toggle('on', +p.getAttribute('data-p') <= n); });
      if (REDUCED && P) drawStatic();
    }
    function pick() {
      var vh = W.innerHeight, best = 0, bd = 1e9;
      var sr = stage.parentNode.getBoundingClientRect(), side = sr.left > steps[0].getBoundingClientRect().right - 2 || sr.right < steps[0].getBoundingClientRect().left + 2;
      var ref = side ? vh * .55 : (Math.max(0, sr.bottom) + vh) / 2;
      var first = steps[0].getBoundingClientRect();
      if (first.top > ref + vh * .12) { setStage(0); return; }
      steps.forEach(function (s) { var r = s.getBoundingClientRect(); var d = Math.abs((r.top + r.bottom) / 2 - ref); if (d < bd) { bd = d; best = +s.getAttribute('data-step'); } });
      setStage(best);
    }
    W.addEventListener('scroll', pick, { passive: true }); W.addEventListener('resize', pick); pick();
    function labels() { var small = stage.getBoundingClientRect().width < 640; $$('[data-short]', stage).forEach(function (t) { if (!t.hasAttribute('data-long')) t.setAttribute('data-long', t.textContent); t.textContent = small ? t.getAttribute('data-short') : t.getAttribute('data-long'); }); }
    labels(); W.addEventListener('resize', labels);
    var ctx = cv.getContext('2d'), dpr = 1, scale = 1;
    var C = { force: '#FFFFFF', data: '#3FD0FF', ring: '#0B1220' };
    function size() { var r = stage.getBoundingClientRect(); dpr = Math.min(W.devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); scale = r.width / 1000; }
    size(); W.addEventListener('resize', function () { size(); if (REDUCED) drawStatic(); });
    var CH = [170, 270, 370, 470], LANE = [200, 320, 440];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function route(p) { var ly = LANE[p.lane]; return [[170, CH[p.ch]], [390, ly], [520, ly], [680, ly], [820, 320]]; }
    function seg(pts) { var L = [0]; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return L; }
    function at(pts, L, s) { for (var i = 1; i < pts.length; i++) if (s <= L[i]) { var t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t, pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]; } var n = pts.length - 1; return [pts[n][0], pts[n][1], 1, 0]; }
    function make(spread) { var p = { ch: (Math.random() * 4) | 0, lane: (Math.random() * 3) | 0, v: rnd(120, 210), s: 0 }; p.pts = route(p); p.L = seg(p.pts); p.s = spread ? Math.random() * p.L[p.L.length - 1] : -rnd(0, 260); return p; }
    P = []; for (var k = 0; k < 40; k++) P.push(make(true));
    function endFor(p) { var st = cur; return st <= 0 ? p.L[1] - 14 : st === 1 ? p.L[2] : p.L[4]; }
    function draw(dt) {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0); ctx.clearRect(0, 0, 1000, 640);
      var n = cur >= 4 ? 40 : 24, speed = cur >= 3 ? 1.35 : 1;
      for (var i = 0; i < n; i++) {
        var p = P[i]; if (dt) p.s += p.v * speed * dt;
        var end = endFor(p); if (p.s > end) { if (dt) P[i] = make(false); continue; } if (p.s < 0) continue;
        var q = at(p.pts, p.L, p.s), x = q[0], y = q[1], fade = Math.min(1, (end - p.s) / 40, p.s / 30);
        if (x < 388) { var len = Math.hypot(q[2], q[3]) || 1, ux = q[2] / len, uy = q[3] / len, tl = 16 + p.v * .06;
          ctx.globalAlpha = .85 * fade; ctx.strokeStyle = C.force; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - ux * tl, y - uy * tl); ctx.lineTo(x, y); ctx.stroke();
        } else if ((x > 512 && x < 688) || x > 812) { continue;
        } else { ctx.globalAlpha = fade; ctx.fillStyle = C.ring; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, 6.283); ctx.fill(); ctx.fillStyle = C.data; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    }
    function drawStatic() { P.forEach(function (p) { p.s = Math.random() * endFor(p); }); draw(0); }
    if (REDUCED) { drawStatic(); return; }
    var vis = false, last = 0, raf = 0;
    function loop(t) { var dt = last ? Math.min((t - last) / 1000, .05) : 0; last = t; draw(dt); raf = vis && !D.hidden ? requestAnimationFrame(loop) : 0; }
    function go() { if (!raf && vis && !D.hidden) { last = 0; raf = requestAnimationFrame(loop); } }
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(stage);
    D.addEventListener('visibilitychange', go);
  }

  // ------------------------------------------------------------------------------------------------ IA hero: a lighter echo — the five layers play once when seen
  function echo() {
    var st = $('[data-echo]'); if (!st) return;
    if (REDUCED || !('IntersectionObserver' in W)) { st.setAttribute('data-stage', '5'); return; }
    var played = false;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting || played) return; played = true; o.disconnect();
      [1, 2, 3, 4, 5].forEach(function (n, i) { setTimeout(function () { st.setAttribute('data-stage', String(n)); }, 350 + i * 900); });
    }, { threshold: .35 }).observe(st);
  }

  // ------------------------------------------------------------------------------------------------ boot
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(heroIntro); else heroIntro();
  ruler(); reveal(); juntos(); echo();
  if (REDUCED) { var w0 = $('[data-cy-word]'); if (w0) w0.textContent = 'talleres a dos voces'; }
})();
