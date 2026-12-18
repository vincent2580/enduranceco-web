/* Portada · «De 0 a 100» (Alejandro, 18 dic): el fondo sin barco.
   - Una red de puntos rectos entra desde la izquierda y abajo y se une en «Mentalidad» (0).
   - Cada etapa alcanzada lanza un destello de sonar; al llegar a 100 salen las ondas, ordenadas.
   - Detrás, la misma ola de puntos que el resto de la web.
   - Encima de la línea, los tramos A · Presentación, B · Servicio y C · Cierre (se colocan desde aquí). */
(function () {
  'use strict';
  var W = window, D = document;
  function init() {
    var sec = D.querySelector('[data-metodo]'); if (!sec) return;
    var cv = sec.querySelector('[data-mnet]'), wrap = sec.querySelector('.mj-wrap'); if (!cv || !wrap) return;
    var ctx = cv.getContext('2d'), items = [].slice.call(sec.querySelectorAll('.mj li')), dots = items.map(function (li) { return li.querySelector('.dot') || li; });
    var groups = [].slice.call(sec.querySelectorAll('.mg')), N = items.length;
    var REDUCED = /[?&]still=1\b/.test(location.search) || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var SEED = [], dpr = 1, w = 0, h = 0, P = [], rings = [], wasOn = items.map(function () { return false; }), waveK = 0, T = 0, last = 0, vis = false, raf = 0, fr = 0;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function size() {
      var r = cv.getBoundingClientRect(); dpr = Math.min(W.devicePixelRatio || 1, 2); w = Math.max(1, r.width); h = Math.max(1, r.height);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      var n = Math.round(Math.max(40, Math.min(110, w * h / 9000))); P = []; for (var i = 0; i < n; i++) P.push(spawn({}, true));
      layoutGroups();
    }
    function dpos(i) { var r = dots[i].getBoundingClientRect(), c = cv.getBoundingClientRect(); return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top }; }
    function spawn(p, any) {                                  // nace en el borde izquierdo o en el de abajo (mitad izquierda) y va recto hacia «Mentalidad»
      if (Math.random() < .55) { p.x = -20; p.y = rnd(0, h); } else { p.x = rnd(0, w * .5); p.y = h + 20; }
      p.v = rnd(20, 44); p.r = rnd(.9, 2.1); p.age = 0;
      if (any) { var P0 = dots.length ? dpos(0) : { x: w * .1, y: h * .4 }, k = Math.random() * .92; p.x += (P0.x - p.x) * k; p.y += (P0.y - p.y) * k; p.age = 2; }
      return p;
    }
    var crm = D.getElementById('crm'), cc = null, cx2 = null;            // «Tu forma de vender», justo debajo: la misma ola de puntos, continuada
    if (crm) { cc = D.createElement('canvas'); cc.className = 'crm-bg'; cc.setAttribute('aria-hidden', 'true'); crm.insertBefore(cc, crm.firstChild); cx2 = cc.getContext('2d'); }
    function drawCrm() {
      if (!cc) return; var r = crm.getBoundingClientRect(); if (r.bottom < 0 || r.top > W.innerHeight) return;
      var cw = crm.clientWidth, ch = crm.clientHeight; if (cc.width !== Math.round(cw * dpr) || cc.height !== Math.round(ch * dpr)) { cc.width = Math.round(cw * dpr); cc.height = Math.round(ch * dpr); }
      cx2.setTransform(dpr, 0, 0, dpr, 0, 0); cx2.clearRect(0, 0, cw, ch); gridOn(cx2, cw, ch, h, T + 4);
    }
    function gridOn(c, cw, ch, off, T) {
      var g = 26, y0 = Math.floor(off / g) * g;
      for (var gx = -g; gx < cw + g; gx += g) for (var gy = y0 - g * 2; gy < off + ch + g * 2; gy += g) {
        var p1 = gx * .011 + T * .7, p2 = gy * .016 - T * .55, p3 = (gx + gy) * .006 + T * .4, zh = Math.sin(p1) + Math.sin(p2) + Math.sin(p3);
        var px = gx + Math.cos(p1) * 19 + Math.cos(p3) * 12, py = gy + Math.cos(p2) * 17 + Math.cos(p3) * 12 + zh * 5 - off, lift = (zh + 3) / 6;
        c.fillStyle = 'rgba(110,210,250,' + (Math.min(.75, .05 + .42 * lift * lift) * .5).toFixed(3) + ')'; c.beginPath(); c.arc(px, py, .5 + 1.5 * lift, 0, 6.283); c.fill();
      }
    }
    function grid(T) {                                        // la misma ola de puntos que el resto de la web, discreta
      var g = 26;
      for (var gx = -g; gx < w + g; gx += g) for (var gy = -g * 2; gy < h + g * 2; gy += g) {
        var p1 = gx * .011 + T * .7, p2 = gy * .016 - T * .55, p3 = (gx + gy) * .006 + T * .4, zh = Math.sin(p1) + Math.sin(p2) + Math.sin(p3);
        var px = gx + Math.cos(p1) * 19 + Math.cos(p3) * 12, py = gy + Math.cos(p2) * 17 + Math.cos(p3) * 12 + zh * 5, lift = (zh + 3) / 6;
        ctx.fillStyle = 'rgba(110,210,250,' + (Math.min(.75, .05 + .42 * lift * lift) * .5).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(px, py, .5 + 1.5 * lift, 0, 6.283); ctx.fill();
      }
    }
    function layoutGroups() {                                 // los tramos A · B · C: corchete sobre la línea (o a la derecha, en columna)
      if (!groups.length) return;
      var wr = wrap.getBoundingClientRect(), vert = items.length > 1 && Math.abs(dpos(1).x - dpos(0).x) < 4;
      function at(i) { var lo = Math.floor(i), hi = Math.ceil(i), a = dots[lo].getBoundingClientRect(), b = dots[hi].getBoundingClientRect(), f = i - lo;
        return { x: (a.left + a.width / 2) * (1 - f) + (b.left + b.width / 2) * f - wr.left, y: (a.top + a.height / 2) * (1 - f) + (b.top + b.height / 2) * f - wr.top, r: a.height / 2 }; }
      groups.forEach(function (g) {
        var A = at(+g.dataset.a), B = at(+g.dataset.b), L = at(+g.dataset.at), path = g.querySelector('path'), d, lx, ly, ax, ay, rr = 9;
        g.classList.toggle('v', vert);
        if (!vert) {                                          // líneas verticales que suben desde los puntos que separan los tramos (sin línea horizontal)
          var y0 = A.y - A.r - 6, y1 = y0 - 44;
          d = 'M' + A.x + ' ' + y0 + 'V' + y1 + 'M' + B.x + ' ' + y0 + 'V' + y1;
          ax = L.x; ay = y0 - 22; lx = L.x; ly = y0 - 22;
        } else {
          var x0 = wr.width - 46, x1 = wr.width - 8;
          d = 'M' + x0 + ' ' + A.y + 'H' + x1 + 'M' + x0 + ' ' + B.y + 'H' + x1;
          ax = x1 - 10; ay = L.y; lx = x1 - 10; ly = L.y;
        }
        path.setAttribute('d', d); var len = Math.ceil(path.getTotalLength()) + 2; g.style.setProperty('--L', len);
        g.style.setProperty('--lx', lx + 'px'); g.style.setProperty('--ly', ly + 'px'); g.style.setProperty('--ax', ax + 'px'); g.style.setProperty('--ay', ay + 'px');
      });
    }
    function frame(now) {
      var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now; T += dt; fr++;
      if (fr % 30 === 1) layoutGroups();
      draw(dt);
      raf = vis && !D.hidden && !REDUCED ? requestAnimationFrame(frame) : 0;
    }
    function draw(dt) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      var P0 = dpos(0), PN = dpos(N - 1), i, j, p, q;
      // estados: destellos al alcanzar cada etapa, tramos A · B · C y ondas al final
      items.forEach(function (li, k) { var on = li.classList.contains('on'); if (on && !wasOn[k] && !REDUCED && T > .3) rings.push({ i: k, t: T, big: k === N - 1 }); wasOn[k] = on; });
      groups.forEach(function (g) { var it = items[+g.dataset.on]; g.classList.toggle('on', !!it && it.classList.contains('on')); });
      var tgt = items[N - 1].classList.contains('on') ? 1 : 0; waveK = REDUCED ? tgt : waveK + (tgt - waveK) * Math.min(1, dt * (tgt ? .9 : 2.5));
      // 1 · la red: puntos rectos que se unen en «Mentalidad»
      for (i = 0; i < P.length; i++) {
        p = P[i]; var dx = P0.x - p.x, dy = P0.y - p.y, dd = Math.hypot(dx, dy) || 1;
        if (dd < 7) { spawn(p, false); continue; }
        p.x += dx / dd * p.v * dt; p.y += dy / dd * p.v * dt; p.age += dt; p.d = dd;
        p.a = Math.min(1, p.age * 1.2) * Math.min(1, dd / 40);
      }
      ctx.lineWidth = 1;
      for (i = 0; i < P.length; i++) { p = P[i]; for (j = i + 1; j < P.length; j++) { q = P[j]; var ex = p.x - q.x, ey = p.y - q.y, e2 = ex * ex + ey * ey; if (e2 < 8100) {
        ctx.strokeStyle = 'rgba(80,190,240,' + ((1 - Math.sqrt(e2) / 90) * .32 * Math.min(p.a, q.a)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } } }
      for (i = 0; i < P.length; i++) { p = P[i];
        if (p.d < 170) { ctx.strokeStyle = 'rgba(80,190,240,' + ((1 - p.d / 170) * .45 * p.a).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(P0.x, P0.y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(110,210,250,' + (.85 * p.a).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      // foco en «Mentalidad»
      var gl = ctx.createRadialGradient(P0.x, P0.y, 0, P0.x, P0.y, 60); gl.addColorStop(0, 'rgba(63,208,255,.35)'); gl.addColorStop(1, 'rgba(63,208,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(P0.x, P0.y, 60, 0, 6.283); ctx.fill();
      var pr = (T % 2.4) / 2.4; ctx.strokeStyle = 'rgba(63,208,255,' + (.5 * (1 - pr)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(P0.x, P0.y, 18 + pr * 34, 0, 6.283); ctx.stroke();
      // 2 · destellos de sonar en cada etapa alcanzada
      rings = rings.filter(function (r) { return T - r.t < 2.2; });
      rings.forEach(function (r) {
        var c = dpos(r.i);
        for (var k = 0; k < 3; k++) { var a = (T - r.t - k * .22) / (r.big ? 1.8 : 1.3); if (a <= 0 || a >= 1) continue;
          ctx.strokeStyle = 'rgba(63,208,255,' + (.85 * (1 - a)).toFixed(3) + ')'; ctx.lineWidth = 1.6 - a; ctx.beginPath(); ctx.arc(c.x, c.y, 16 + a * (r.big ? 110 : 64), 0, 6.283); ctx.stroke(); }
        var fl = Math.max(0, 1 - (T - r.t) / .5); if (fl) { var g2 = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 46); g2.addColorStop(0, 'rgba(160,235,255,' + (.55 * fl).toFixed(3) + ')'); g2.addColorStop(1, 'rgba(63,208,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(c.x, c.y, 46, 0, 6.283); ctx.fill(); }
      });
      ctx.lineWidth = 1;
      // 3 · al llegar a 100: las ondas, en orden, como en la portada
      if (waveK > .01) {
        var S = 15, Lmax = Math.hypot(Math.max(w - PN.x, PN.x), Math.max(h - PN.y, PN.y)) + 60, vert = Math.abs(dpos(1).x - P0.x) < 4;
        var a0 = vert ? .25 : -.32, a1 = vert ? 1.35 : 1.25;
        for (var s = 0; s < S; s++) {
          var th = a0 + (a1 - a0) * s / (S - 1), cx = Math.cos(th), cy = Math.sin(th), len = Lmax * waveK;
          ctx.beginPath();
          for (var u = 0; u <= len; u += 8) {
            var amp = 13 * Math.min(1, u / 120), off = Math.sin(u * .03 - T * 2 + s * .55) * amp, x = PN.x + cx * u - cy * off, y = PN.y + cy * u + cx * off;
            if (u === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(63,208,255,' + (.3 * waveK).toFixed(3) + ')'; ctx.stroke(); ctx.lineWidth = 1;
          var R = SEED[s] || (SEED[s] = (function () { var a = []; for (var q = 0; q < 9; q++) a.push({ ph: Math.random(), v: 28 + Math.random() * 70, r: 1.4 + Math.random() * 1.1 }); return a; })());
          for (var q = 0; q < R.length; q++) {                 // los puntos avanzan por su onda, cada uno a su ritmo, del 100 hacia el borde
            var dd = R[q]; u = ((T * dd.v + dd.ph * Lmax) % Lmax); if (u > len) continue;
            amp = 13 * Math.min(1, u / 120); off = Math.sin(u * .03 - T * 2 + s * .55) * amp; x = PN.x + cx * u - cy * off; y = PN.y + cy * u + cx * off;
            var fa = Math.min(1, u / 40) * (1 - u / Lmax) * waveK;
            if (fa > .02) { ctx.fillStyle = 'rgba(140,222,255,' + fa.toFixed(3) + ')'; ctx.beginPath(); ctx.arc(x, y, dd.r, 0, 6.283); ctx.fill(); }
          }
        }
      }
      // abajo, la red y las ondas se difuminan hacia «Tu forma de vender»; la ola de puntos sigue, detrás
      ctx.globalCompositeOperation = 'destination-out';
      var fg = ctx.createLinearGradient(0, h * .72, 0, h); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.fillStyle = fg; ctx.fillRect(0, h * .72, w, h * .28);
      ctx.globalCompositeOperation = 'destination-over'; grid(T + 4); ctx.globalCompositeOperation = 'source-over';
      drawCrm();
    }
    function go() { if (!raf && vis && !D.hidden && !REDUCED) { last = 0; raf = requestAnimationFrame(frame); } }
    size(); draw(0);
    W.addEventListener('resize', function () { size(); draw(0); });
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { layoutGroups(); });
    W.addEventListener('scroll', function () { if (REDUCED) draw(0); }, { passive: true });
    if ('IntersectionObserver' in W) { var seen = new Map(), io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); vis = false; seen.forEach(function (v) { vis = vis || v; }); go(); }); io.observe(sec); if (crm) io.observe(crm); } else { vis = true; go(); }
    D.addEventListener('visibilitychange', go);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init); else init();
})();
