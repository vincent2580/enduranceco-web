/* Endurance & Co · Ronda 2 — Constancia · claro. Menu, racha switch mirror, demo forms and the pulse rail.
   Vanilla JS, no dependencies. The pages are pre-rendered and work without it (rail = static numbered list). */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- menu (≤ 1180 px) */
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  if (btn && nav) {
    var label = btn.querySelector(".menu-btn__label");
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (label) label.textContent = open ? btn.dataset.close : btn.dataset.open;
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (ev) { if (ev.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
    });
    window.matchMedia("(min-width: 1181px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
  }

  /* ---------------------------------------------------------------- racha switch: CSS (:has) swaps; JS mirrors state */
  var racha = document.getElementById("racha");
  if (racha) {
    var sync = function () {
      var on = racha.querySelector('input[name="racha"]:checked');
      racha.setAttribute("data-racha", on ? on.value : "mala-racha");
    };
    racha.addEventListener("change", sync);
    sync();
  }

  /* ---------------------------------------------------------------- demo forms: send nothing */
  Array.prototype.forEach.call(document.querySelectorAll("form.demo-form"), function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var invalid = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (el) { return !el.checkValidity(); });
      if (invalid.length) { invalid[0].reportValidity(); invalid[0].focus(); return; }
      var status = form.querySelector(".form-status");
      if (status) status.textContent = form.dataset.success || "";
      form.reset();
    });
  });

  /* ---------------------------------------------------------------- thin progress line (< 1024 px) */
  var prog = document.querySelector(".progress");
  function progress() {
    if (!prog) return;
    var max = doc.scrollHeight - window.innerHeight;
    prog.style.setProperty("--p", max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4) : "0");
  }

  /* ---------------------------------------------------------------- the pulse rail (≥ 1024 px) */
  var rail = document.querySelector(".rail");
  var list = rail && rail.querySelector(".rail__list");
  var stops = rail ? Array.prototype.slice.call(rail.querySelectorAll(".rail__stop")) : [];
  var secs = stops.map(function (a) { return document.getElementById(a.getAttribute("data-target")); });
  var ok = rail && stops.length > 1 && secs.every(Boolean);

  var NS = "http://www.w3.org/2000/svg", svg, base, lit, tip;
  var pts = [], cum = [], total = 0, stopY = [], startY = 0, drawn = -1, ready = false, current = null;
  var BEAT = [[0, 0], [-5, 5], [8, 10], [-4, 15], [0, 19]];   // a small ECG beat just above each stop

  if (ok) {
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "rail__svg"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    base = document.createElementNS(NS, "path"); base.setAttribute("class", "base");
    lit = document.createElementNS(NS, "path"); lit.setAttribute("class", "lit");
    tip = document.createElementNS(NS, "circle"); tip.setAttribute("class", "tip"); tip.setAttribute("r", "3");
    svg.appendChild(base); svg.appendChild(lit); svg.appendChild(tip);
    list.insertBefore(svg, list.firstChild);
  }

  function layout() {
    if (!ok || !rail.offsetWidth) return false;
    var lr = list.getBoundingClientRect();
    svg.setAttribute("width", lr.width); svg.setAttribute("height", lr.height);
    svg.setAttribute("viewBox", "0 0 " + lr.width + " " + lr.height);
    var c = stops.map(function (a) {
      var r = a.querySelector(".rail__dot").getBoundingClientRect();
      return { x: r.left + r.width / 2 - lr.left, y: r.top + r.height / 2 - lr.top };
    });
    stopY = c.map(function (p) { return p.y; });
    var x = c[0].x;
    startY = Math.max(6, c[0].y - 40);
    pts = [{ x: x, y: startY }];
    for (var i = 0; i < c.length; i++) {
      var prev = i === 0 ? startY : c[i - 1].y;
      var b0 = c[i].y - 27;
      if (b0 > prev + 8) BEAT.forEach(function (b) { pts.push({ x: x + b[0], y: b0 + b[1] }); });
      pts.push({ x: x, y: c[i].y });
    }
    cum = [0]; total = 0;
    var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var k = 1; k < pts.length; k++) {
      total += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
      cum.push(total);
      d += "L" + pts[k].x.toFixed(1) + " " + pts[k].y.toFixed(1);
    }
    base.setAttribute("d", d); lit.setAttribute("d", d);
    lit.style.strokeDasharray = total + " " + total;
    drawn = -1;
    return true;
  }

  function lengthAtY(y) {
    if (y <= pts[0].y) return 0;
    for (var k = 1; k < pts.length; k++) {
      if (pts[k].y >= y) {
        var a = pts[k - 1], b = pts[k];
        var f = b.y === a.y ? 1 : (y - a.y) / (b.y - a.y);
        return cum[k - 1] + f * (cum[k] - cum[k - 1]);
      }
    }
    return total;
  }
  function pointAt(L) {
    for (var k = 1; k < cum.length; k++) {
      if (cum[k] >= L) {
        var a = pts[k - 1], b = pts[k], seg = cum[k] - cum[k - 1], f = seg ? (L - cum[k - 1]) / seg : 0;
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
    }
    return pts[pts.length - 1];
  }

  /* scroll position -> y on the rail: piecewise between section tops and stop positions */
  function railY() {
    var vh = window.innerHeight, probe = window.scrollY + vh * 0.45;
    if (window.scrollY + vh >= doc.scrollHeight - 4) return stopY[stopY.length - 1];
    var A = [0], Ry = [startY];
    secs.forEach(function (s, i) { A.push(s.getBoundingClientRect().top + window.scrollY); Ry.push(stopY[i]); });
    if (probe <= A[0]) return Ry[0];
    for (var i = 1; i < A.length; i++) {
      if (probe < A[i]) {
        var f = (probe - A[i - 1]) / Math.max(1, A[i] - A[i - 1]);
        return Ry[i - 1] + f * (Ry[i] - Ry[i - 1]);
      }
    }
    return Ry[Ry.length - 1];
  }

  function draw(y, beats) {
    var L = Math.max(0, Math.min(total, lengthAtY(y)));
    if (Math.abs(L - drawn) < 0.4) return;
    drawn = L;
    lit.style.strokeDashoffset = (total - L).toFixed(1);
    var p = pointAt(L);
    tip.setAttribute("cx", p.x.toFixed(1)); tip.setAttribute("cy", p.y.toFixed(1));
    tip.style.opacity = L > 1 && L < total - 1 ? "1" : "0";
    stops.forEach(function (a, i) {
      var on = stopY[i] <= p.y + 0.5;
      if (on && !a.classList.contains("on") && beats && !reduce) {
        a.classList.add("beat-now");
        setTimeout(function () { a.classList.remove("beat-now"); }, 800);
      }
      a.classList.toggle("on", on);
    });
  }

  function markCurrent() {
    if (!ok) return;
    var id = null, lim = window.innerHeight * 0.45;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= lim) id = s.id; });
    if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) id = secs[secs.length - 1].id;
    if (id === current) return;
    current = id;
    stops.forEach(function (a) {
      if (a.getAttribute("data-target") === id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }

  function update(beats) {
    progress();
    if (!ok) return;
    if (ready) draw(reduce ? stopY[stopY.length - 1] : railY(), beats);
    markCurrent();
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(true); });
  }, { passive: true });

  function relayout() { if (layout()) { ready = true; drawn = -1; update(false); } }

  function intro() {
    if (!layout()) { update(false); return; }
    if (reduce) { ready = true; update(false); return; }
    var goal = railY(), t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var f = Math.min(1, (ts - t0) / 1100), ease = 1 - Math.pow(1 - f, 3);
      draw(startY + (goal - startY) * ease, false);
      if (f < 1) requestAnimationFrame(step); else { ready = true; update(false); }
    }
    requestAnimationFrame(step);
  }

  intro();
  progress();
  window.addEventListener("resize", function () { requestAnimationFrame(relayout); });
  if (window.ResizeObserver && ok) new ResizeObserver(function () { requestAnimationFrame(relayout); }).observe(rail);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  window.addEventListener("load", relayout);
})();
