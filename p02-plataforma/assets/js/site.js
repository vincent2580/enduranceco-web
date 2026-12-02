/* Endurance & Co · Propuesta 02 — Plataforma: mega-menu, mobile menu, demo forms, remembered audience. */
(function () {
  "use strict";
  var doc = document;

  // ---- "Servicios" mega-menu (disclosure: Enter/Space/↓ open, Esc closes, Tab out closes)
  var megaBtn = doc.querySelector("[data-mega-btn]");
  var mega = doc.getElementById("mega");
  function setMega(open, focusFirst) {
    if (!megaBtn || !mega) return;
    megaBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mega.hidden = !open;
    if (open && focusFirst) { var a = mega.querySelector("a"); if (a) a.focus(); }
  }
  if (megaBtn && mega) {
    megaBtn.addEventListener("click", function () { setMega(megaBtn.getAttribute("aria-expanded") !== "true"); });
    megaBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setMega(true, true); }
    });
    // the panel sits right after the button in the DOM, so Tab walks into its links naturally
    var megaItem = megaBtn.closest("li") || megaBtn.parentNode;
    megaItem.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mega.hidden) { e.preventDefault(); setMega(false); megaBtn.focus(); }
    });
    mega.addEventListener("click", function (e) { if (e.target.closest("a")) setMega(false); });
    doc.addEventListener("click", function (e) {
      if (!mega.hidden && !megaItem.contains(e.target)) setMega(false);
    });
    doc.addEventListener("focusin", function (e) {
      if (!mega.hidden && !megaItem.contains(e.target)) setMega(false);
    });
  }

  // ---- mobile menu
  var menuBtn = doc.querySelector("[data-menu-btn]");
  var mnav = doc.getElementById("mnav");
  function setMenu(open) {
    if (!menuBtn || !mnav) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    mnav.hidden = !open;
    var lab = menuBtn.querySelector("[data-menu-label]");
    if (lab) lab.textContent = open ? menuBtn.getAttribute("data-close-label") : menuBtn.getAttribute("data-open-label");
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !mnav.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth >= 1100) setMenu(false); });
  }

  // ---- demo forms: send nothing, show the demo message
  Array.prototype.forEach.call(doc.querySelectorAll("[data-demo-form]"), function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = form.querySelector(":invalid");
      if (bad) { form.classList.add("tried"); bad.focus(); if (bad.reportValidity) bad.reportValidity(); return; }
      var ok = form.querySelector("[data-success]");
      if (ok) { ok.hidden = false; }
    });
  });

  // ---- audience chooser: remember the choice for this visit (the highlighting itself is pure CSS)
  var KEY = "p02-aud";
  var radios = doc.querySelectorAll('input[name="aud"]');
  try {
    var saved = sessionStorage.getItem(KEY);
    if (saved) { var r = doc.getElementById("aud-" + saved); if (r) r.checked = true; }
  } catch (err) { /* storage blocked: fine */ }
  Array.prototype.forEach.call(radios, function (r) {
    r.addEventListener("change", function () { try { sessionStorage.setItem(KEY, r.value); } catch (err) {} });
  });
})();
