/* Endurance & Co · Ronda 2 — De 0 a 100 · oscuro (journey.js copied from round-1 De 0 a 100 and extended).
   NEW: Firma's endurance line lives in the right rail as a pulse line: drawn as you scroll, a small ECG beat before
   every stage stop, a heartbeat on each stop when the line reaches it, a finish circle at the last stop.
   The 0→100 counter: follows the scroll between stage sections (each section carries data-p = 0…100),
   drives the right-hand rail (desktop) and the bottom bar (phones), and counts the big stage numbers up
   once when they come into view. Reduced motion: the counter shows each section's own number (no
   interpolation, no count-up). Demo forms: send nothing. No network, no storage. */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var stages = Array.prototype.slice.call(document.querySelectorAll(".stage[data-p]"));
  var counter = document.getElementById("counter");
  var mNum = document.getElementById("mbarNum");
  var mTitle = document.getElementById("mbarTitle");
  var mNow = document.getElementById("mbarNow");
  var railItems = Array.prototype.slice.call(document.querySelectorAll(".stops li"));
  var sheetItems = Array.prototype.slice.call(document.querySelectorAll(".sheet-list li"));
  var titles = railItems.map(function (li) {
    var t = li.querySelector(".r-title");
    return t ? t.textContent : "";
  });
  var lastVal = -1, lastIdx = -1, ticking = false;

  function startOf(el) {
    /* scroll position at which a stage "arrives" (its top reaches 20 % of the viewport); never below 0 */
    /* round 2: a stage arrives when its top reaches the top of the window (below the review bar), so a rail
       click lands exactly on the stop's number (37, not 38) */
    var bar = parseFloat(getComputedStyle(root).getPropertyValue("--proposal-chrome-h")) || 0;
    return Math.max(0, el.getBoundingClientRect().top + window.scrollY - bar - 16);
  }
  function measure() {
    var s = window.scrollY;
    var idx = 0;
    for (var i = 0; i < stages.length; i++) { if (startOf(stages[i]) <= s) idx = i; }
    var p0 = +stages[idx].getAttribute("data-p");
    var val = p0;
    var atEnd = window.innerHeight + s >= document.documentElement.scrollHeight - 4;
    if (atEnd) { idx = stages.length - 1; val = 100; }
    else if (!reduce && idx < stages.length - 1) {
      var a = startOf(stages[idx]);
      var b = startOf(stages[idx + 1]);
      var p1 = +stages[idx + 1].getAttribute("data-p");
      var t = Math.max(0, Math.min(1, (s - a) / Math.max(1, b - a)));
      val = Math.round(p0 + (p1 - p0) * t);
    }
    return { idx: idx, val: val };
  }

  function render() {
    ticking = false;
    if (!stages.length) return;
    var m = measure();
    if (m.val !== lastVal) {
      lastVal = m.val;
      root.style.setProperty("--prog", m.val);
      if (counter) counter.textContent = m.val;
      if (mNum) mNum.textContent = m.val;
      drawPulse(m.val);
    }
    if (m.idx !== lastIdx) {
      lastIdx = m.idx;
      [railItems, sheetItems].forEach(function (list) {
        list.forEach(function (li, i) {
          if (list === railItems && !reduce && i <= m.idx && reached.indexOf(i) < 0) {
            reached.push(i);
            if (i > 0 && booted) { li.classList.remove("beat"); void li.offsetWidth; li.classList.add("beat"); }
          }
          li.classList.toggle("done", i < m.idx);
          li.classList.toggle("cur", i === m.idx);
          var a = li.querySelector("a");
          if (a) { if (i === m.idx) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); }
        });
      });
      if (mTitle) mTitle.textContent = titles[m.idx] || "";
      if (mNow) mNow.setAttribute("href", "#" + stages[m.idx].id);
    }
  }
  /* ---- the pulse line (SVG built from the stop positions; the plain track stays as the no-JS fallback) ---- */
  var track = document.querySelector(".rail .track");
  var NS = "http://www.w3.org/2000/svg";
  var svg, base, lit, tip, pts = [], cum = [], total = 0, y0 = 0, y1 = 0, reached = [], booted = false;
  if (track && railItems.length > 1) {
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "pline"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    base = document.createElementNS(NS, "path"); base.setAttribute("class", "base");
    lit = document.createElementNS(NS, "path"); lit.setAttribute("class", "lit");
    tip = document.createElementNS(NS, "circle"); tip.setAttribute("class", "tip"); tip.setAttribute("r", "3.5");
    svg.appendChild(base); svg.appendChild(lit); svg.appendChild(tip);
    track.insertBefore(svg, track.firstChild);
    railItems.forEach(function (li) { li.addEventListener("animationend", function () { li.classList.remove("beat"); }); });
  }
  function layoutPulse() {
    if (!svg || !track.offsetHeight) return;
    var tr = track.getBoundingClientRect();
    var w = track.clientWidth, h = track.offsetHeight;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h); svg.setAttribute("width", w); svg.setAttribute("height", h);
    var c = railItems.map(function (li) {
      var d = li.querySelector(".r-dot").getBoundingClientRect();
      return { x: d.left + d.width / 2 - tr.left, y: d.top + d.height / 2 - tr.top, r: d.height / 2 };
    });
    var x = c[0].x;
    y0 = c[0].y; y1 = c[c.length - 1].y;
    pts = [{ x: x, y: y0 }];
    /* a small ECG beat just before every stop (Firma's beat, scaled to the gap) */
    var beat = [[0, 0], [3, .1], [0, .2], [0, .32], [-4, .4], [7, .56], [-5, .72], [0, .8], [0, 1]];
    for (var i = 1; i < c.length; i++) {
      var top = c[i - 1].y + c[i - 1].r + 2, end = c[i].y - c[i].r - 2;
      var gap = end - top, bh = Math.min(30, gap * 0.7);
      if (bh > 10) {
        var bs = end - bh - Math.min(6, (gap - bh) / 2);
        beat.forEach(function (b) { pts.push({ x: x + b[0] * Math.min(1, bh / 24), y: bs + b[1] * bh }); });
      }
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
    drawPulse(lastVal < 0 ? 0 : lastVal);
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
  function drawPulse(val) {
    if (!svg || !pts.length) return;
    var L = lengthAtY(y0 + (y1 - y0) * Math.max(0, Math.min(100, val)) / 100);
    lit.style.strokeDashoffset = (total - L).toFixed(1);
    var p = pointAt(L);
    tip.setAttribute("cx", p.x.toFixed(1)); tip.setAttribute("cy", p.y.toFixed(1));
    tip.style.opacity = val >= 100 ? "0" : "1";
  }

  function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(render); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { layoutPulse(); onScroll(); });
  render();
  layoutPulse();
  booted = true;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutPulse);
  /* the review bar pushes the rail down after load: re-measure whenever the track changes size */
  if (track && "ResizeObserver" in window) new ResizeObserver(function () { layoutPulse(); }).observe(track);

  /* Big stage numbers count up once, from the previous stage's number. */
  if (!reduce && "IntersectionObserver" in window) {
    var nums = Array.prototype.slice.call(document.querySelectorAll(".band-num[data-count]"));
    var prev = 0;
    nums.forEach(function (el) {
      var to = +el.getAttribute("data-count");
      el.setAttribute("data-from", prev);
      prev = to;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, from = +el.getAttribute("data-from"), to = +el.getAttribute("data-count");
        if (to === from) return;
        var t0 = null, dur = 700;
        el.textContent = from;
        function step(ts) {
          if (t0 === null) t0 = ts;
          var k = Math.min(1, (ts - t0) / dur);
          k = 1 - Math.pow(1 - k, 3);
          el.textContent = Math.round(from + (to - from) * k);
          if (k < 1) window.requestAnimationFrame(step);
        }
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) io.observe(el); /* only those below the first screen */
    });
  }

  /* Phone/tablet: stage sheet */
  var btn = document.getElementById("mbarBtn");
  var sheet = document.getElementById("sheet");
  function setSheet(open) {
    if (!btn || !sheet) return;
    sheet.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? btn.getAttribute("data-close") : btn.getAttribute("data-open");
    if (open) { var f = sheet.querySelector("li.cur a") || sheet.querySelector("a"); if (f) f.focus(); }
  }
  if (btn && sheet) {
    btn.addEventListener("click", function () { setSheet(sheet.hidden); });
    sheet.addEventListener("click", function (ev) { if (ev.target.closest("a")) setSheet(false); });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !sheet.hidden) { setSheet(false); btn.focus(); }
    });
  }

  /* Demo forms: nothing is sent. */
  Array.prototype.forEach.call(document.querySelectorAll("form[data-demo]"), function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var ok = form.querySelector(".form-ok");
      if (ok) ok.textContent = form.getAttribute("data-success");
      form.reset();
    });
  });
})();
