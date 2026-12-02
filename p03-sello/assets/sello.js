/* Endurance & Co · Propuesta 03 — Sello: chapter menu (phones), current chapter in the rail, demo forms. */
(function () {
  "use strict";
  var rail = document.getElementById("rail");
  var toggle = rail && rail.querySelector(".rail-toggle");
  var label = toggle && toggle.querySelector(".rt-label");

  function setOpen(open) {
    if (!rail || !toggle) return;
    rail.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (label) label.textContent = open ? toggle.dataset.close : toggle.dataset.open;
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setOpen(!rail.classList.contains("is-open")); });
    rail.querySelectorAll(".rail-nav a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && rail.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", function (ev) {
      if (rail.classList.contains("is-open") && !rail.contains(ev.target)) setOpen(false);
    });
  }

  // current chapter in the rail
  var links = Array.prototype.slice.call(document.querySelectorAll(".r-list a[data-target]"));
  var byId = {};
  links.forEach(function (a) { byId[a.dataset.target] = a; });
  var sections = links.map(function (a) { return document.getElementById(a.dataset.target); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      for (var i = 0; i < sections.length; i++) { if (visible[sections[i].id]) { current = sections[i].id; break; } }
      links.forEach(function (a) {
        var on = a.dataset.target === current;
        a.classList.toggle("is-current", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  // demo forms: never send anything
  document.querySelectorAll("form.demo-form").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var out = f.querySelector(".form-success");
      if (out) out.textContent = f.dataset.success || "";
    });
  });
})();
