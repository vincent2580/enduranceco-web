/*!
 * Proposal chrome — the shared "you are looking at proposal NN of M" bar for a multi-proposal review site.
 * Vanilla JS, no dependencies, safe in any framework (renders into its own Shadow DOM). Copy chrome.js + chrome.css
 * to <site-root>/propuestas/globalsys/shared/chrome/ and include it on every proposal page:
 *
 *   <script src="/propuestas/globalsys/shared/chrome/chrome.js" defer></script>
 *
 * Include ONLY the script. Never <link> chrome.css into a page: chrome.js loads it into its own Shadow DOM, and a
 * page-level copy's unlayered `a, button { color: inherit }` overrides the proposal's own button/link colours.
 *
 * Data: <shared>/data/proposals.json (resolved relative to this script: ../data/proposals.json), shape
 *   { "chrome": { …optional labels… }, "proposals": [ { "n": 1, "slug": "p01-classic", "title": "Classic" }, … ] }
 *   or window.PROPOSALS = [...] / { proposals: [...] } set before this script (for file:// previews).
 * The current proposal = the first path segment of location.pathname that equals a slug in the list
 * (fallback: a /pNN-name/ segment). Outside a proposal (landing page, /propuestas/globalsys/shared/) the script does nothing.
 *
 * Options (attributes on the <script> tag):
 *   data-mode="top"           (default) desktop: slim top strip that pushes the page down (sets --proposal-chrome-h on
 *                             :root + body padding-top); narrow screens (<= data-breakpoint): bottom-left pill
 *   data-mode="overlay"       never pushes content: floating pill bottom-left at every width (full-screen canvases,
 *                             maps, apps with their own fixed header)
 *   data-slug="p03-wizard"    force the slug (when the URL path does not contain it)
 *   data-data="/x/list.json"  another proposals.json URL
 *   data-home="/"             the "All proposals" link (default: the folder above shared/, i.e. the landing page)
 *   data-breakpoint="720"     pill layout at or below this width (px)
 *   data-collapse-ms="2500"   the mobile pill shrinks to one button after this delay or on scroll down (0 = never;
 *                             default 2500 since 16 Nov 2026, was 6000: QA saw the open pill over content in the
 *                             first mobile viewport of every proposal). A page that loads with a #hash or already
 *                             scrolled starts collapsed (4 Dec 2026: the open pill covered the section jumped to)
 *   data-form="#contact form" the pill steps aside (host attribute data-near-form) while this element is on screen
 *                             ("none" = never; 4 Dec 2026: even the collapsed icon touched contact-form fields)
 *   data-notice / data-item-label / data-all-label / data-pill-notice / data-nav-label   override labels
 *   Labels can also come from proposals.json "chrome": { notice, item, all, pill_notice, nav_label, of }.
 *   Defaults: "Prototype for discussion · draft content", "Proposal", "All proposals", "Prototype", "Website proposals".
 *
 * CSS hooks for the host page (custom properties inherit into the shadow root):
 *   --proposal-chrome-h       height the strip occupies (0px for pill/overlay/dismissed). Use it for your own fixed
 *                             or sticky header: `top: var(--proposal-chrome-h, 0px)`.
 *   --proposal-chrome-bottom  pill distance from the bottom (default 12px; e.g. 76px above a bottom tab bar or a
 *                             chat composer — may be changed per route at runtime with style.setProperty)
 *   --proposal-chrome-left    pill distance from the left (default 12px)
 *   --proposal-chrome-bg / -bg-deep / -fg / -focus / -font   colours and font (default: --color-primary from
 *                             tokens.css, white text, --color-accent focus halo, --font-body)
 * URL / storage switches:
 *   ?proposal-chrome=off                              hide everything (also for screenshots)
 *   sessionStorage "proposal-chrome-dismissed" = "1"  set by the close button; a small restore button remains
 *   sessionStorage "proposal-chrome-hidden"    = "1"  hide everything incl. the restore button (shoot.py --hide-chrome)
 * Behaviour kept from the first production use: the pill auto-collapses (after data-collapse-ms or on scroll down)
 * and expands on scroll up / tap; it hides while the user types in a field (it covered chat composers); it
 * re-attaches itself if a framework re-renders <body>; at the very end of a scrolled page or inner scroller it steps
 * aside (host attribute data-at-end; it covered the last footer line) and returns on scroll up. JS API: window.ProposalChrome { slug, current, prev, next,
 * relayout(), hide(), show() }.
 */
(function () {
  "use strict";
  if (window.__proposalChromeLoaded) return;
  window.__proposalChromeLoaded = true;

  var KEY_DISMISSED = "proposal-chrome-dismissed";
  var KEY_HIDDEN = "proposal-chrome-hidden";
  var DEFAULT_LABELS = {
    notice: "Prototype for discussion · draft content",
    item: "Proposal",
    all: "All proposals",
    pill_notice: "Prototype",
    nav_label: "Website proposals",
    of: "of"
  };

  function store(kind, key, val) {
    try {
      var s = window[kind];
      if (val === undefined) return s.getItem(key);
      if (val === null) s.removeItem(key); else s.setItem(key, val);
    } catch (e) { return null; }
  }

  // ---- locate ourselves -------------------------------------------------------------------------
  var script = document.currentScript;
  if (!script || !/chrome\.js(\?|#|$)/.test(script.src || "")) {
    var all = document.querySelectorAll('script[src*="chrome/chrome.js"]');
    script = all.length ? all[all.length - 1] : null;
  }
  function attr(name, fallback) {
    var v = script && script.getAttribute(name);
    return v === null || v === undefined || v === "" ? fallback : v;
  }
  var scriptUrl = script && script.src ? script.src : new URL("/propuestas/globalsys/shared/chrome/chrome.js", location.href).href;
  var chromeBase = new URL("./", scriptUrl).href;          // …/propuestas/globalsys/shared/chrome/
  var sharedBase = new URL("../", chromeBase).href;        // …/propuestas/globalsys/shared/
  var siteRoot = new URL("../", sharedBase).href;          // …/ (landing page)
  var dataUrl = new URL(attr("data-data", sharedBase + "data/proposals.json"), location.href).href;
  var homeUrl = new URL(attr("data-home", siteRoot + "index.html"), location.href).href;
  var mode = attr("data-mode", "top");
  if (mode !== "overlay" && mode !== "top") mode = "top";
  var breakpoint = parseInt(attr("data-breakpoint", "720"), 10) || 720;
  var collapseMs = parseInt(attr("data-collapse-ms", "2500"), 10);
  if (isNaN(collapseMs)) collapseMs = 2500;
  var formSel = attr("data-form", "#contact form");

  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { params = { get: function () { return null; } }; }
  if (params.get("proposal-chrome") === "off" || store("sessionStorage", KEY_HIDDEN) === "1") return;

  // ---- data ---------------------------------------------------------------------------------------
  function normalise(j) {
    if (!j) return { list: [], chrome: {} };
    if (Array.isArray(j)) return { list: j, chrome: {} };
    return { list: Array.isArray(j.proposals) ? j.proposals : [], chrome: j.chrome || {} };
  }
  function loadData() {
    if (window.PROPOSALS) return Promise.resolve(normalise(window.PROPOSALS));
    if (!window.fetch || location.protocol === "file:") return Promise.resolve(normalise(null));
    return fetch(dataUrl, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(normalise)
      .catch(function () { return normalise(null); });
  }

  function detectSlug(list) {
    var forced = attr("data-slug", null);
    if (forced) return forced;
    var segs = (location.pathname || "").split("/").filter(Boolean).map(function (s) {
      try { return decodeURIComponent(s).toLowerCase(); } catch (e) { return s.toLowerCase(); }
    });
    for (var i = 0; i < segs.length; i++) {
      for (var k = 0; k < list.length; k++) if (String(list[k].slug).toLowerCase() === segs[i]) return list[k].slug;
    }
    var m = (location.pathname || "").match(/\/(p\d{2}-[a-z0-9-]+)(\/|$)/i);
    return m ? m[1].toLowerCase() : null;
  }

  function pad(n) { n = Number(n) || 0; return n < 10 ? "0" + n : String(n); }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function href(p) { return siteRoot + p.slug + "/index.html"; }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  var ARROW_L = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARROW_R = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var GRID = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  // ---- host-page rules (outside the shadow root) -------------------------------------------------
  function hostStyle() {
    if (document.getElementById("proposal-chrome-host-style")) return;
    var s = document.createElement("style");
    s.id = "proposal-chrome-host-style";
    s.textContent =
      ":root{--proposal-chrome-h:0px}" +
      "html.pc-push body{padding-top:var(--proposal-chrome-h)}" +
      "html.pc-push{scroll-padding-top:var(--proposal-chrome-h)}" +
      "#proposal-chrome-host{all:initial}";
    (document.head || document.documentElement).appendChild(s);
  }

  var host, root, onPill = null;
  var mq = window.matchMedia ? window.matchMedia("(max-width: " + breakpoint + "px)") : { matches: false };

  function applyLayout() {
    var dismissed = store("sessionStorage", KEY_DISMISSED) === "1";
    var compact = mode === "overlay" || mq.matches;
    var layout = dismissed ? "restore" : compact ? "pill" : "strip";
    var before = host && host.getAttribute("data-layout");
    if (host) host.setAttribute("data-layout", layout);
    if (layout === "pill" && before !== "pill" && onPill) onPill();
    var push = !dismissed && !compact;
    var h = push && root ? (root.querySelector(".pc-strip") || {}).offsetHeight || 36 : 0;
    document.documentElement.style.setProperty("--proposal-chrome-h", h + "px");
    document.documentElement.classList.toggle("pc-push", push);
  }

  function render(data) {
    var list = (data.list || []).slice().sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
    var slug = detectSlug(list);
    if (!slug) return; // not inside a proposal (landing page, shared kit) → do nothing
    var ATTRS = { notice: "data-notice", item: "data-item-label", all: "data-all-label",
      pill_notice: "data-pill-notice", nav_label: "data-nav-label", of: "data-of-label" };
    var L = {};
    for (var k in DEFAULT_LABELS) L[k] = attr(ATTRS[k], (data.chrome && data.chrome[k]) || DEFAULT_LABELS[k]);
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) idx = i;
    var total = list.length;
    var cur = idx >= 0 ? list[idx] : { n: Number((slug.match(/^p(\d{1,3})/i) || [])[1]) || 0, slug: slug, title: slug.replace(/^p\d+-/, "").replace(/-/g, " ") };
    var prev = total ? list[(idx - 1 + total) % total] : null;
    var next = total ? list[(idx + 1) % total] : null;
    if (idx < 0 && total) { prev = list[total - 1]; next = list[0]; }
    if (total === 1 && idx === 0) { prev = null; next = null; }

    hostStyle();
    host = document.createElement("div");
    host.id = "proposal-chrome-host";
    host.setAttribute("data-mode", mode);
    root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

    var css = el("link", { rel: "stylesheet", href: chromeBase + "chrome.css" });
    css.addEventListener("load", function () { host.setAttribute("data-ready", ""); applyLayout(); });
    css.addEventListener("error", function () { host.setAttribute("data-ready", ""); applyLayout(); });
    root.appendChild(el("style", { text: ":host{display:none}:host([data-ready]){display:block}" }));
    root.appendChild(css);

    var numText = L.item + " " + pad(cur.n) + (total ? " " + L.of + " " + pad(total) : "");
    var label = numText + " — " + cur.title;
    var nav = el("nav", { class: "pc", "aria-label": L.nav_label + ": " + label });

    var strip = el("div", { class: "pc-strip" }, [
      el("span", { class: "pc-draft", text: L.notice }),
      el("a", { class: "pc-link pc-all", href: homeUrl, html: GRID + "<span>" + escapeHtml(L.all) + "</span>" }),
      el("span", { class: "pc-current", "aria-current": "page" }, [
        el("span", { class: "pc-num", text: numText }),
        el("span", { class: "pc-sep", "aria-hidden": "true", text: "—" }),
        el("span", { class: "pc-title", text: cur.title })
      ]),
      el("span", { class: "pc-pn" }, [
        prev ? el("a", { class: "pc-link pc-prev", href: href(prev), rel: "prev", "aria-label": "Previous: " + pad(prev.n) + " " + prev.title, html: ARROW_L + "<span class='pc-pn-t'>" + pad(prev.n) + " " + escapeHtml(prev.title) + "</span>" }) : null,
        next ? el("a", { class: "pc-link pc-next", href: href(next), rel: "next", "aria-label": "Next: " + pad(next.n) + " " + next.title, html: "<span class='pc-pn-t'>" + pad(next.n) + " " + escapeHtml(next.title) + "</span>" + ARROW_R }) : null
      ]),
      el("button", { class: "pc-btn pc-close", type: "button", "aria-label": "Hide this bar", title: "Hide", html: CLOSE })
    ]);

    var pill = el("div", { class: "pc-pill" }, [
      el("a", { class: "pc-pbtn", href: homeUrl, "aria-label": L.all, title: L.all, html: GRID }),
      prev ? el("a", { class: "pc-pbtn", href: href(prev), rel: "prev", "aria-label": "Previous: " + prev.title, html: ARROW_L }) : null,
      el("span", { class: "pc-pnum", title: label, "aria-current": "page" }, [
        el("span", { class: "pc-pdraft", text: L.pill_notice }),
        el("b", { text: pad(cur.n) + (total ? "/" + pad(total) : "") })
      ]),
      next ? el("a", { class: "pc-pbtn", href: href(next), rel: "next", "aria-label": "Next: " + next.title, html: ARROW_R }) : null,
      el("button", { class: "pc-pbtn pc-close", type: "button", "aria-label": "Hide this bar", title: "Hide", html: CLOSE })
    ]);

    var restore = el("button", { class: "pc-restore", type: "button", "aria-label": "Show the bar (" + label + ")", title: "Show the bar", html: GRID });

    nav.appendChild(strip); nav.appendChild(pill); nav.appendChild(restore);
    root.appendChild(nav);

    Array.prototype.forEach.call(nav.querySelectorAll(".pc-close"), function (b) {
      b.addEventListener("click", function () {
        store("sessionStorage", KEY_DISMISSED, "1"); applyLayout();
        setTimeout(function () { var r = root.querySelector(".pc-restore"); if (r) r.focus(); }, 0);
      });
    });
    restore.addEventListener("click", function () {
      store("sessionStorage", KEY_DISMISSED, null); applyLayout();
      setTimeout(function () { var a = root.querySelector(host.getAttribute("data-layout") === "strip" ? ".pc-all" : ".pc-pbtn"); if (a) a.focus(); }, 0);
    });

    (document.body || document.documentElement).appendChild(host);
    applyLayout();
    // Some frameworks render straight into <body> and remove foreign nodes → re-attach.
    if (window.MutationObserver && document.body) {
      new MutationObserver(function () {
        if (!host.isConnected) { document.body.appendChild(host); applyLayout(); }
      }).observe(document.body, { childList: true });
    }

    // ---- pill: collapse to one button (after collapseMs or on scroll down), expand on scroll up / tap,
    //      hide while the user types in a field (it covered chat composers and bottom sheets) ----
    var gridLink = pill.firstChild, collapseT = null, lastY = {};
    function isPill() { return host.getAttribute("data-layout") === "pill"; }
    function setCollapsed(on) {
      if (on && isPill()) { host.setAttribute("data-collapsed", ""); gridLink.setAttribute("aria-label", "Show the bar"); }
      else { host.removeAttribute("data-collapsed"); gridLink.setAttribute("aria-label", L.all); }
    }
    function scheduleCollapse() {
      clearTimeout(collapseT);
      if (collapseMs > 0) collapseT = setTimeout(function () { setCollapsed(true); }, collapseMs);
    }
    gridLink.addEventListener("click", function (e) {
      if (host.hasAttribute("data-collapsed")) { e.preventDefault(); setCollapsed(false); scheduleCollapse(); }
    });
    document.addEventListener("scroll", function (e) {
      if (!isPill() || collapseMs <= 0) return;
      var t = (e.target === document || !e.target || e.target.nodeType !== 1) ? (document.scrollingElement || document.documentElement) : e.target;
      var key = (t === document.scrollingElement || t === document.documentElement) ? "doc" : "el";
      var y = t.scrollTop || 0, prevY = lastY[key] || 0;
      if (Math.abs(y - prevY) < 24) return;
      lastY[key] = y;
      if (y > prevY && y > 60) { clearTimeout(collapseT); setCollapsed(true); }
      else { setCollapsed(false); scheduleCollapse(); }
    }, { capture: true, passive: true });
    // At the very end of a scrolled page (or inner scroller) the pill steps aside, so the last footer line is never
    // hidden; it returns as soon as the reader scrolls back up (added 6 Nov 2026, DIP run: 8 of 10 footers covered).
    document.addEventListener("scroll", function (e) {
      if (!isPill()) return;
      var t = (e.target === document || !e.target || e.target.nodeType !== 1) ? (document.scrollingElement || document.documentElement) : e.target;
      var room = (t.scrollHeight || 0) - (t.clientHeight || 0);
      if (room < 120) return;
      if ((t.scrollTop || 0) >= room - 8) host.setAttribute("data-at-end", ""); else host.removeAttribute("data-at-end");
    }, { capture: true, passive: true });
    function isField(n) {
      if (!n || n.nodeType !== 1) return false;
      if (n.isContentEditable || n.tagName === "TEXTAREA" || n.tagName === "SELECT") return true;
      return n.tagName === "INPUT" && !/^(button|submit|reset|checkbox|radio|file|range|color|image)$/i.test(n.type || "");
    }
    document.addEventListener("focusin", function (e) { if (isPill() && isField(e.target)) host.setAttribute("data-typing", ""); });
    document.addEventListener("focusout", function () { host.removeAttribute("data-typing"); });
    // Steps aside while the page's form (data-form, default "#contact form") is on screen: even the collapsed icon
    // touched form fields and labels on phones (added 4 Dec 2026, round-12 website run).
    var nearForm = null; try { nearForm = formSel === "none" ? null : document.querySelector(formSel); } catch (e) { nearForm = null; }
    if (nearForm && "IntersectionObserver" in window) new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) host.setAttribute("data-near-form", ""); else host.removeAttribute("data-near-form"); });
    }).observe(nearForm);
    // Landing on a section link (#contact …) or mid-page: start collapsed, so the open pill never covers the section
    // the visitor jumped to (round-12 QA: it covered contact-form labels for 2.5 s on phones).
    onPill = function () { // runs whenever the layout becomes the pill
      if (location.hash || (window.scrollY || 0) > 0) { clearTimeout(collapseT); setCollapsed(true); }
      else scheduleCollapse();
    };
    onPill();

    if (mq.addEventListener) mq.addEventListener("change", applyLayout); else if (mq.addListener) mq.addListener(applyLayout);
    window.addEventListener("resize", debounce(applyLayout, 120));
    window.ProposalChrome = { slug: slug, mode: mode, current: cur, prev: prev, next: next, relayout: applyLayout,
      hide: function () { store("sessionStorage", KEY_DISMISSED, "1"); applyLayout(); },
      show: function () { store("sessionStorage", KEY_DISMISSED, null); applyLayout(); } };
  }

  function start() { loadData().then(render); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
