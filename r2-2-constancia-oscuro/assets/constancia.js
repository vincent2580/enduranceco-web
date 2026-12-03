/* Endurance & Co · Ronda 2 — Constancia · oscuro. Menu, remembered profile, demo forms and the pulse rail.
   Vanilla JS, no dependencies. The pages are pre-rendered and work without it (the rail is then a static hairline
   with numbered links; the chooser and the racha switch are pure CSS). */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- menu (≤ 1180 px) */
  var btn = doc.querySelector(".menu-btn");
  var nav = doc.getElementById("nav");
  if (btn && nav) {
    var label = btn.querySelector(".menu-btn__label");
    var setOpen = function (open) {
      nav.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (label) label.textContent = open ? btn.dataset.close : btn.dataset.open;
    };
    btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (ev) { if (ev.target.closest("a")) setOpen(false); });
    doc.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { setOpen(false); btn.focus(); }
    });
    window.matchMedia("(min-width: 1181px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
  }

  /* ---------------------------------------------------------------- «¿Quién eres?»: remember the profile for this visit */
  var KEY = "r2-2-aud";
  try {
    var saved = sessionStorage.getItem(KEY);
    if (saved) { var r = doc.getElementById("aud-" + saved); if (r) r.checked = true; }
  } catch (err) { /* storage blocked: fine */ }
  Array.prototype.forEach.call(doc.querySelectorAll('input[name="aud"]'), function (r) {
    r.addEventListener("change", function () { try { sessionStorage.setItem(KEY, r.value); } catch (err) {} });
  });

  /* ---------------------------------------------------------------- demo forms: send nothing */
  Array.prototype.forEach.call(doc.querySelectorAll("form.demo-form"), function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var invalid = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (el) { return !el.checkValidity(); });
      if (invalid.length) { invalid[0].reportValidity(); invalid[0].focus(); return; }
      var status = form.querySelector(".form-status");
      if (status) status.textContent = form.dataset.success || "";
      form.reset();
    });
  });

  /* ---------------------------------------------------------------- tablet/phone: thin right-edge progress line */
  var mini = doc.querySelector(".rail-mini");
  function miniUpdate() {
    if (!mini) return;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    mini.style.setProperty("--p", p.toFixed(4));
  }

  /* ---------------------------------------------------------------- desktop: the pulse rail */
  var rail = doc.querySelector(".rail");
  var items = rail ? Array.prototype.slice.call(rail.querySelectorAll(".rail__item")) : [];
  var sections = items.map(function (li) {
    var a = li.querySelector("a");
    return doc.getElementById(a.getAttribute("data-target"));
  });
  var ok = rail && items.length > 1 && sections.every(Boolean);

  var NS = "http://www.w3.org/2000/svg";
  var svg, base, lit, tip, finish, ring;
  var pts = [], cum = [], total = 0, ys = [], startY = 0, drawn = -1, introDone = false, active = false;
  var reachedBefore = [], currentIdx = -1;

  if (ok) {
    svg = doc.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    base = doc.createElementNS(NS, "path"); base.setAttribute("class", "base");
    lit = doc.createElementNS(NS, "path"); lit.setAttribute("class", "lit");
    finish = doc.createElementNS(NS, "circle"); finish.setAttribute("class", "finish"); finish.setAttribute("r", "8");
    ring = doc.createElementNS(NS, "circle"); ring.setAttribute("class", "ring"); ring.setAttribute("r", "4");
    tip = doc.createElementNS(NS, "circle"); tip.setAttribute("class", "tip"); tip.setAttribute("r", "3.5");
    svg.appendChild(base); svg.appendChild(lit); svg.appendChild(ring); svg.appendChild(finish); svg.appendChild(tip);
    rail.insertBefore(svg, rail.firstChild);
    rail.classList.add("is-drawn");
  }

  // ECG beat drawn on the line at each stop (dx, dy from the stop centre); y grows monotonically
  var BEAT = [[0, -14], [3, -10], [0, -7], [-6, -2], [10, 4], [-3, 9], [0, 13]];

  function layout() {
    active = ok && window.getComputedStyle(rail).display !== "none";
    if (!active) return;
    var rr = rail.getBoundingClientRect();
    var cx = 40;
    svg.setAttribute("viewBox", "0 0 " + rr.width + " " + rr.height);
    ys = items.map(function (li) { var b = li.getBoundingClientRect(); return b.top + b.height / 2 - rr.top; });
    startY = 18;
    pts = [{ x: cx, y: startY }];
    for (var i = 0; i < ys.length; i++) {
      var y = ys[i];
      if (i < ys.length - 1) {
        BEAT.forEach(function (b) { pts.push({ x: cx + b[0], y: y + b[1] }); });
      } else {
        pts.push({ x: cx, y: y - 8 });
      }
    }
    cum = [0]; total = 0;
    var d = "M" + pts[0].x + " " + pts[0].y.toFixed(1);
    for (var k = 1; k < pts.length; k++) {
      total += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
      cum.push(total);
      d += "L" + pts[k].x.toFixed(1) + " " + pts[k].y.toFixed(1);
    }
    base.setAttribute("d", d); lit.setAttribute("d", d);
    lit.style.strokeDasharray = total + " " + total;
    finish.setAttribute("cx", cx); finish.setAttribute("cy", ys[ys.length - 1].toFixed(1));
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

  /* where the line should be: a section's beat completes when its top passes 40 % of the viewport */
  function targetY() {
    var end = window.scrollY + window.innerHeight >= doc.documentElement.scrollHeight - 4;
    if (end) return ys[ys.length - 1] + 1;
    var ref = window.scrollY + window.innerHeight * 0.4;
    var tops = sections.map(function (s) { return s.getBoundingClientRect().top + window.scrollY; });
    var bTop = ys[0] + BEAT[BEAT.length - 1][1];
    if (ref < tops[0]) {
      var f0 = Math.max(0, Math.min(1, ref / Math.max(1, tops[0])));
      return startY + f0 * (bTop - startY);
    }
    for (var i = 0; i < tops.length - 1; i++) {
      if (ref < tops[i + 1]) {
        var a = ys[i] + BEAT[BEAT.length - 1][1];
        var b = i + 1 < ys.length - 1 ? ys[i + 1] + BEAT[0][1] : ys[i + 1] - 8;
        var f = (ref - tops[i]) / Math.max(1, tops[i + 1] - tops[i]);
        // the beat itself plays in the last 12 % of the stretch
        if (f < 0.88) return a + (f / 0.88) * (b - a);
        var nextEnd = i + 1 < ys.length - 1 ? ys[i + 1] + BEAT[BEAT.length - 1][1] : ys[i + 1];
        return b + ((f - 0.88) / 0.12) * (nextEnd - b);
      }
    }
    return ys[ys.length - 1] + 1;
  }

  function mark(tipY, animate, all) {
    var cur = -1;
    for (var i = 0; i < items.length; i++) {
      var on = all || ys[i] <= tipY + 0.5;
      items[i].classList.toggle("is-on", on);
      if (on) cur = i;
      if (on && !reachedBefore[i] && animate && !reduce) {
        (function (li, y) {
          li.classList.remove("is-beat"); void li.offsetWidth; li.classList.add("is-beat");
          setTimeout(function () { li.classList.remove("is-beat"); }, 750);
          ring.setAttribute("cx", 40); ring.setAttribute("cy", y.toFixed(1));
          ring.classList.remove("go"); void ring.getBoundingClientRect(); ring.classList.add("go");
        })(items[i], ys[i]);
      }
      reachedBefore[i] = on;
    }
    finish.classList.toggle("on", cur === items.length - 1);
    if (cur !== currentIdx) {
      currentIdx = cur;
      items.forEach(function (li, j) {
        li.classList.toggle("is-current", j === cur);
        var a = li.querySelector("a");
        if (j === cur) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
    }
  }

  function draw(L, animate) {
    L = Math.max(0, Math.min(total, L));
    if (Math.abs(L - drawn) < 0.3) return;
    drawn = L;
    lit.style.strokeDashoffset = (total - L).toFixed(1);
    var p = pointAt(L);
    tip.setAttribute("cx", p.x.toFixed(1)); tip.setAttribute("cy", p.y.toFixed(1));
    tip.style.opacity = L > 1 && L < total - 1 ? "1" : "0";
    mark(p.y, animate, L >= total - 0.5);
  }

  function update(animate) {
    miniUpdate();
    if (!active) return;
    var L = lengthAtY(targetY());
    if (reduce) {
      // static: the whole line is drawn; only the current stop follows the scroll
      if (drawn !== total) { lit.style.strokeDashoffset = "0"; tip.style.opacity = "0"; drawn = total; }
      var ty = pointAt(L).y;
      var cur = -1;
      for (var i = 0; i < items.length; i++) { items[i].classList.add("is-on"); if (ys[i] <= ty + 0.5) cur = i; }
      finish.classList.add("on");
      items.forEach(function (li, j) {
        li.classList.toggle("is-current", j === cur);
        var a = li.querySelector("a");
        if (j === cur) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
      });
      return;
    }
    if (introDone) draw(L, animate);
  }

  function intro() {
    if (!active || reduce) { introDone = true; update(false); return; }
    var goal = lengthAtY(targetY()), t0 = null, dur = 1200;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var f = Math.min(1, (ts - t0) / dur);
      var k = 1 - Math.pow(1 - f, 3);
      draw(goal * k, false);
      if (f < 1) requestAnimationFrame(step);
      else { introDone = true; update(false); }
    }
    requestAnimationFrame(step);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(true); });
  }

  if (ok) layout();
  miniUpdate();
  intro();
  window.addEventListener("scroll", onScroll, { passive: true });
  var relayout = function () { if (ok) { layout(); } update(false); };
  window.addEventListener("resize", function () { requestAnimationFrame(relayout); });
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(relayout); }).observe(doc.body);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
})();
