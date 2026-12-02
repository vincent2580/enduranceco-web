/* Endurance & Co · Propuesta 04 — Constancia. Small enhancements only; the pages work without JS. */
(function () {
  "use strict";

  /* menu (≤ 1180 px) */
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

  /* racha switch: CSS (:has) does the swap; JS mirrors the state for older browsers */
  var racha = document.getElementById("racha");
  if (racha) {
    var sync = function () {
      var on = racha.querySelector('input[name="racha"]:checked');
      racha.setAttribute("data-racha", on ? on.value : "mala-racha");
    };
    racha.addEventListener("change", sync);
    sync();
  }

  /* demo forms: send nothing */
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
})();
