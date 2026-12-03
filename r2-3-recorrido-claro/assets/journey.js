/* Endurance & Co · Ronda 2 — De 0 a 100 · claro.
   The 0→100 counter: follows the scroll between stage sections (each section carries data-p = 0…100),
   drives the right-hand pulse rail (desktop: the line fills, each reached stop beats once, the finish
   circle lights at Contacto) and the bottom bar (phones), and counts the big stage numbers up once when
   they come into view. Reduced motion: static — the counter shows each section's own number (no
   interpolation, no count-up, no beat). Demo forms: send nothing. No network, no storage. */
(function () {
  "use strict";
  var root = document.documentElement;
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
    return Math.max(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2);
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
      /* hold the stage's own number until its top reaches the top bar (a rail click lands exactly on it) */
      var bar = (parseFloat(getComputedStyle(root).getPropertyValue("--proposal-chrome-h")) || 0) + 12;
      var a = Math.max(startOf(stages[idx]), stages[idx].getBoundingClientRect().top + window.scrollY - bar);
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
    }
    if (m.idx !== lastIdx) {
      lastIdx = m.idx;
      [railItems, sheetItems].forEach(function (list) {
        list.forEach(function (li, i) {
          li.classList.toggle("done", i < m.idx);
          li.classList.toggle("cur", i === m.idx);
          var a = li.querySelector("a");
          if (a) { if (i === m.idx) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); }
        });
      });
      /* heartbeat: the stop that has just been reached beats once */
      if (!reduce) {
        railItems.forEach(function (li, i) { if (i > m.idx) li.classList.remove("beat"); });
        var li = railItems[m.idx];
        if (li && !li.classList.contains("beat")) li.classList.add("beat");
      }
      if (mTitle) mTitle.textContent = titles[m.idx] || "";
      if (mNow) mNow.setAttribute("href", "#" + stages[m.idx].id);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; window.requestAnimationFrame(render); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  render();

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
