/* Oficio (propuesta 05): full-screen menu, header hairline, itinerary rail, demo forms. No network calls. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  doc.classList.add("js");
  if (reduce) doc.classList.add("reduce");

  /* ---- full-screen menu (dialog behaviour: focus trap, Esc, return focus) ---- */
  var menu = document.querySelector("[data-menu]");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  function focusables() {
    return Array.prototype.slice.call(menu.querySelectorAll("a[href], button:not([disabled])"));
  }
  function openMenu() {
    menu.hidden = false;
    doc.classList.add("menu-open");
    openBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () {
      menu.classList.add("is-open");
      var first = menu.querySelector(".menu__nav a");
      if (first) first.focus();
    });
  }
  function closeMenu(returnFocus) {
    menu.classList.remove("is-open");
    doc.classList.remove("menu-open");
    openBtn.setAttribute("aria-expanded", "false");
    var done = function () { menu.hidden = true; };
    if (reduce) done(); else setTimeout(done, 220);
    if (returnFocus !== false) openBtn.focus();
  }
  if (menu && openBtn && closeBtn) {
    openBtn.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", function () { closeMenu(); });
    menu.addEventListener("click", function (ev) {
      var a = ev.target.closest("a");
      if (a) closeMenu(false);
    });
    document.addEventListener("keydown", function (ev) {
      if (menu.hidden) return;
      if (ev.key === "Escape") { ev.preventDefault(); closeMenu(); return; }
      if (ev.key === "Tab") {
        var f = focusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---- header hairline once the page scrolls ---- */
  var head = document.querySelector("[data-head]");
  var itin = document.querySelector("[data-itin]");
  var fill = itin && itin.querySelector(".itin__fill");
  var ticking = false;
  function onScroll() {
    ticking = false;
    if (head) head.classList.toggle("is-scrolled", window.scrollY > 8);
    if (fill && !reduce) {
      var r = itin.getBoundingClientRect();
      var vh = window.innerHeight;
      var p = (vh * 0.62 - r.top) / r.height;
      p = Math.max(0, Math.min(1, p));
      itin.style.setProperty("--p", p.toFixed(3));
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- itinerary stops appear one by one (static with reduced motion) ---- */
  var stops = document.querySelectorAll("[data-reveal]");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px" });
    stops.forEach(function (s) { s.classList.add("will-reveal"); io.observe(s); });
  }

  /* ---- demo forms: never send anything ---- */
  document.querySelectorAll("[data-demo-form]").forEach(function (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var bad = Array.prototype.filter.call(form.querySelectorAll("[required]"), function (el) {
        return !el.checkValidity();
      });
      form.querySelectorAll("[aria-invalid]").forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (bad.length) {
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        bad[0].focus();
        return;
      }
      var ok = form.querySelector("[data-ok]");
      if (ok) { ok.hidden = false; }
      form.reset();
    });
  });
})();
