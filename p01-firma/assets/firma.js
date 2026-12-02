/* Endurance & Co — Propuesta 01 · Firma. The endurance line, the section index, the menu and the demo forms.
   Vanilla JS, no dependencies. Pages are pre-rendered and work without it. */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- menu */
  var btn = document.querySelector(".menu-btn");
  var menu = document.getElementById("menu");
  if (btn && menu) {
    var lbl = btn.querySelector(".menu-lbl");
    var setOpen = function (open, focusBack) {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (lbl) lbl.textContent = open ? lbl.getAttribute("data-close") : lbl.getAttribute("data-open");
      if (open) { var first = menu.querySelector("a"); if (first) first.focus(); }
      else if (focusBack) btn.focus();
    };
    btn.addEventListener("click", function () { setOpen(menu.hidden); });
    menu.addEventListener("click", function (ev) { if (ev.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !menu.hidden) setOpen(false, true);
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 1360 && !menu.hidden) setOpen(false); });
  }

  /* ---------------------------------------------------------------- demo forms (send nothing) */
  Array.prototype.forEach.call(document.querySelectorAll("form[data-demo]"), function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var msg = form.querySelector(".form-status span");
      if (msg) { msg.hidden = false; }
      form.reset();
    });
  });

  /* ---------------------------------------------------------------- the endurance line */
  var track = document.querySelector(".track");
  if (!track) return;
  var nodes = Array.prototype.slice.call(track.querySelectorAll(".node"));
  if (nodes.length < 2) return;
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("class", "eline");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  var base = document.createElementNS(NS, "path"); base.setAttribute("class", "base");
  var lit = document.createElementNS(NS, "path"); lit.setAttribute("class", "lit");
  var tip = document.createElementNS(NS, "circle"); tip.setAttribute("class", "tip"); tip.setAttribute("r", "3.5");
  svg.appendChild(base); svg.appendChild(lit); svg.appendChild(tip);
  track.insertBefore(svg, track.firstChild);

  var pts = [], cum = [], total = 0, nodeY = [], drawn = -1, introDone = false;

  function layout() {
    var mr = track.getBoundingClientRect();
    var w = track.clientWidth, h = track.offsetHeight;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("width", w); svg.setAttribute("height", h);
    svg.style.height = h + "px";
    var c = nodes.map(function (n) {
      var r = n.getBoundingClientRect();
      return { x: r.left + r.width / 2 - mr.left, y: r.top + r.height / 2 - mr.top };
    });
    nodeY = c.map(function (p) { return p.y; });
    var x = c[0].x;
    pts = [{ x: x, y: c[0].y }];
    // the pulse: an ECG-like beat on the rail, at the hero's facts strip
    var pulseEl = track.querySelector("[data-pulse]");
    if (pulseEl) {
      var py = pulseEl.getBoundingClientRect().top - mr.top - 38;
      if (py > c[0].y + 20 && py + 80 < c[1].y) {
        var neg = Math.min(1, Math.max(0, (x - 3) / 12));
        var beat = [[0, 0], [4, 6], [0, 12], [0, 22], [-6, 27], [24, 37], [-12, 47], [0, 53], [0, 61], [6, 69], [0, 77]];
        beat.forEach(function (b) { pts.push({ x: x + (b[0] < 0 ? b[0] * neg : b[0]), y: py + b[1] }); });
      }
    }
    for (var i = 1; i < c.length; i++) pts.push({ x: c[i].x, y: c[i].y });
    // cumulative lengths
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
        var a = pts[k - 1], b = pts[k], seg = cum[k] - cum[k - 1];
        var f = seg ? (L - cum[k - 1]) / seg : 0;
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
      }
    }
    return pts[pts.length - 1];
  }

  function draw(L) {
    L = Math.max(0, Math.min(total, L));
    if (Math.abs(L - drawn) < 0.5) return;
    drawn = L;
    lit.style.strokeDashoffset = (total - L).toFixed(1);
    var p = pointAt(L);
    tip.setAttribute("cx", p.x.toFixed(1)); tip.setAttribute("cy", p.y.toFixed(1));
    tip.style.opacity = L > 1 && L < total - 1 ? "1" : "0";
    var yTip = p.y;
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.toggle("on", nodeY[i] <= yTip + 1);
  }

  function target() {
    var top = track.getBoundingClientRect().top + window.scrollY;
    var atEnd = window.scrollY + window.innerHeight >= doc.scrollHeight - 4;
    if (atEnd) return total;
    return lengthAtY(window.scrollY + window.innerHeight * 0.85 - top);
  }

  /* section index: mark the current section in the sticky bar */
  var links = Array.prototype.slice.call(document.querySelectorAll(".index a, .menu-list a"));
  var sections = Array.prototype.slice.call(track.querySelectorAll(":scope > section[id]"));
  var current = null;
  function markCurrent() {
    if (!document.body.classList.contains("page-home")) return;
    var id = null, lim = window.innerHeight * 0.4;
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= lim) id = s.id; });
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      var h = a.getAttribute("href") || "";
      var on = id && (h === "#" + id || (id === "talleres" && /talleres\/$/.test(h)));
      a.classList.toggle("is-current", !!on);
      if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (introDone) draw(reduce ? total : target());
      markCurrent();
    });
  }

  function intro() {
    if (reduce) { draw(total); introDone = true; return; }
    var goal = target(), t0 = null, dur = 1400;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var f = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - f, 3);
      draw(goal * e);
      if (f < 1) requestAnimationFrame(step);
      else { introDone = true; draw(target()); }
    }
    requestAnimationFrame(step);
  }

  layout();
  intro();
  markCurrent();
  window.addEventListener("scroll", onScroll, { passive: true });
  var relayout = function () { layout(); if (introDone) draw(reduce ? total : target()); };
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(relayout); }).observe(track);
  else window.addEventListener("resize", relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
})();
