/* Review landing page — behaviour (vanilla JS, no dependencies). Template asset of the ai--web-design-studio skill.
   Reads its settings from <script id="landing-config" type="application/json"> (written by landing_shots.py from
   site.json): storage_key, subject, mailto_to, public_url, labels {…}.
   - ☆ Shortlist toggles on cards and in the compare table (kept in localStorage under storage_key)
   - sticky shortlist tray: rank (↑/↓), comment, copy as plain text, e-mail via mailto: (To = mailto_to, may be empty)
   - Home / second-screen screenshot switch on each card (second image loaded on demand)
   - "Show only my shortlist" filter
   - optional tier filter (All / Tier n buttons + the tier boxes; only when the page has .tier-filter) */
(function () {
  "use strict";

  var cfg = {};
  try { cfg = JSON.parse(document.getElementById("landing-config").textContent || "{}"); } catch (e) { cfg = {}; }
  var T = cfg.labels || {};
  function t(key, fallback, vars) {
    var s = T[key] || fallback;
    if (vars) for (var k in vars) s = s.split("{" + k + "}").join(vars[k]);
    return s;
  }
  var KEY = cfg.storage_key || "proposals-shortlist-v1";
  var SUBJECT = cfg.subject || "Website proposals — our shortlist";
  var MAILTO_TO = cfg.mailto_to || "";
  var PUBLIC_ORIGIN = (cfg.public_url || "").replace(/\/+$/, "");

  var cards = Array.prototype.slice.call(document.querySelectorAll(".card[data-slug]"));
  var info = {};
  cards.forEach(function (c) {
    info[c.dataset.slug] = { n: Number(c.dataset.n), title: c.dataset.title, href: c.dataset.href };
  });

  var state = load();

  function load() {
    var s = { order: [], comment: "" };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (raw && Array.isArray(raw.order)) s.order = raw.order.filter(function (x) { return info[x]; });
      if (raw && typeof raw.comment === "string") s.comment = raw.comment;
    } catch (e) { /* private mode or bad JSON: start empty */ }
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function absUrl(href) {
    var base = /^https?:/.test(location.protocol) ? location.href : (PUBLIC_ORIGIN ? PUBLIC_ORIGIN + "/" : location.href);
    try { return new URL(href, base).href; } catch (e) { return (PUBLIC_ORIGIN || "") + "/" + href.replace(/^\//, ""); }
  }

  var announcer = document.getElementById("announcer");
  function announce(msg) {
    if (!announcer) return;
    announcer.textContent = "";
    setTimeout(function () { announcer.textContent = msg; }, 30);
  }

  // ---- star toggles -----------------------------------------------------------------------------
  function isStarred(slug) { return state.order.indexOf(slug) !== -1; }
  function toggle(slug) {
    var i = state.order.indexOf(slug);
    if (i === -1) state.order.push(slug); else state.order.splice(i, 1);
    save();
    render();
    announce(t(i === -1 ? "added" : "removed", i === -1 ? "Added {title} to your shortlist. {count} selected." : "Removed {title} from your shortlist. {count} selected.",
      { title: info[slug].title, count: state.order.length }));
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("button.star[data-slug]");
    if (b) { toggle(b.dataset.slug); return; }
    var v = e.target.closest && e.target.closest(".view-switch button[data-view]");
    if (v) { switchView(v); return; }
    var o = e.target.closest && e.target.closest("[data-open-tray]");
    if (o) {
      e.preventDefault();
      if (state.order.length) { setPanel(true); document.getElementById("tray-toggle").focus(); }
      else { document.getElementById("proposals").scrollIntoView(); announce(t("empty", "Your shortlist is empty. Press Shortlist on a proposal to add it.")); }
    }
  });

  // ---- screenshot view switch ------------------------------------------------------------------
  function switchView(btn) {
    var card = btn.closest(".card");
    var img = card.querySelector(".shot-frame img");
    if (!img) return;
    var second = btn.dataset.view !== "home";
    var src = second ? img.dataset.second : img.dataset.home;
    var alt = second ? img.dataset.altSecond : img.dataset.altHome;
    if (src) { img.src = src; img.alt = alt || img.alt; }
    card.querySelectorAll(".view-switch button").forEach(function (x) {
      x.setAttribute("aria-pressed", String(x === btn));
    });
  }

  // ---- tray -------------------------------------------------------------------------------------
  var tray = document.getElementById("shortlist");
  var panel = document.getElementById("tray-panel");
  var tgl = document.getElementById("tray-toggle");
  var list = document.getElementById("rank-list");
  var comment = document.getElementById("tray-comment");
  var statusEl = document.getElementById("tray-status");
  var email = document.getElementById("email-list");
  var onlyBtn = document.getElementById("only-starred");
  var cardsEl = document.getElementById("cards");
  var REVIEW = tgl.textContent, ONLY = onlyBtn.textContent;

  function setPanel(open) {
    panel.hidden = !open;
    tgl.setAttribute("aria-expanded", String(open));
    tgl.textContent = open ? t("close", "Close") : REVIEW;
    updateTrayHeight();
  }
  tgl.addEventListener("click", function () { setPanel(panel.hidden); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { setPanel(false); tgl.focus(); }
  });

  comment.value = state.comment;
  comment.addEventListener("input", function () { state.comment = comment.value; save(); updateEmail(); });

  function shortlistText() {
    var lines = [SUBJECT, ""];
    state.order.forEach(function (slug, i) {
      var p = info[slug];
      lines.push((i + 1) + ". " + pad(p.n) + " " + p.title + " — " + absUrl(p.href));
    });
    var c = (state.comment || "").trim();
    if (c) { lines.push("", t("comments", "Comments:"), c); }
    lines.push("", t("all_link", "All proposals:") + " " + absUrl("/"));
    return lines.join("\n");
  }
  function updateEmail() {
    email.href = "mailto:" + encodeURIComponent(MAILTO_TO).replace(/%40/g, "@").replace(/%2C/gi, ",") +
      "?subject=" + encodeURIComponent(SUBJECT) + "&body=" + encodeURIComponent(shortlistText());
  }

  document.getElementById("copy-list").addEventListener("click", function () {
    var text = shortlistText();
    function done(ok) {
      statusEl.textContent = ok ? t("copied", "Copied. Paste it into an e-mail or chat.") : t("copy_failed", "Could not copy automatically. Select the text and copy it.");
      setTimeout(function () { statusEl.textContent = ""; }, 6000);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else { done(fallbackCopy(text)); }
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function move(slug, d) {
    var i = state.order.indexOf(slug), j = i + d;
    if (i < 0 || j < 0 || j >= state.order.length) return;
    state.order.splice(i, 1); state.order.splice(j, 0, slug);
    save(); render();
    var btn = list.querySelector('li[data-slug="' + slug + '"] button[data-move="' + d + '"]');
    if (!btn || btn.disabled) btn = list.querySelector('li[data-slug="' + slug + '"] button[data-move]:not([disabled])');
    if (btn) btn.focus();
    announce(t("moved", "{title} is now number {pos}.", { title: info[slug].title, pos: j + 1 }));
  }
  list.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var slug = b.closest("li").dataset.slug;
    if (b.dataset.move) move(slug, Number(b.dataset.move));
    else if (b.dataset.remove) {
      toggle(slug);
      var first = list.querySelector("button");
      if (first) { first.focus(); }
      else {
        var star = document.querySelector('.card[data-slug="' + slug + '"] button.star');
        if (star) star.focus();
      }
    }
  });

  onlyBtn.addEventListener("click", function () {
    var on = onlyBtn.getAttribute("aria-pressed") !== "true";
    onlyBtn.setAttribute("aria-pressed", String(on));
    onlyBtn.textContent = on ? t("show_all", "Show all") : ONLY;
    cardsEl.classList.toggle("only-starred", on);
  });

  // ---- optional tier filter (rendered only when proposals.json has "tiers") ----------------------
  var tierGroup = document.querySelector(".tier-filter");
  function applyTier(key, quiet) {
    if (!tierGroup) return;
    var shown = 0;
    cards.forEach(function (c) {
      var out = key !== "all" && c.getAttribute("data-tier") !== key;
      c.classList.toggle("tier-out", out);
      if (!out) shown++;
    });
    var label = "";
    tierGroup.querySelectorAll("button[data-tier-filter]").forEach(function (b) {
      var on = b.getAttribute("data-tier-filter") === key;
      b.setAttribute("aria-pressed", String(on));
      if (on) label = b.getAttribute("data-label") || b.textContent;
    });
    if (!quiet) announce(key === "all" ? t("tier_all", "Showing all {count} proposals.", { count: shown })
      : t("tier_some", "Showing {count} proposals in {tier}.", { count: shown, tier: label }));
  }
  if (tierGroup) {
    tierGroup.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-tier-filter]");
      if (b) applyTier(b.getAttribute("data-tier-filter"));
    });
    document.querySelectorAll("a[data-tier-link]").forEach(function (a) {
      a.addEventListener("click", function () { applyTier(a.getAttribute("data-tier-link")); });
    });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function updateTrayHeight() {
    var h = tray.hidden ? 0 : tray.querySelector(".tray-bar").offsetHeight;
    document.documentElement.style.setProperty("--tray-h", h + "px");
    document.body.style.paddingBottom = h ? h + "px" : "";
  }

  function render() {
    var n = state.order.length;
    document.querySelectorAll("button.star[data-slug]").forEach(function (b) {
      var on = isStarred(b.dataset.slug);
      b.setAttribute("aria-pressed", String(on));
      var g = b.querySelector(".glyph"); if (g) g.textContent = on ? "★" : "☆";
      var w = b.querySelector(".word"); if (w) w.textContent = on ? t("shortlisted", "Shortlisted") : t("shortlist", "Shortlist");
    });
    cards.forEach(function (c) { c.classList.toggle("is-starred", isStarred(c.dataset.slug)); });
    document.querySelectorAll("#compare tbody tr[data-slug]").forEach(function (r) { r.classList.toggle("is-starred", isStarred(r.dataset.slug)); });

    var pill = document.querySelector(".top-nav .count-pill");
    if (pill) { pill.textContent = n; pill.classList.toggle("on", n > 0); }

    tray.hidden = n === 0;
    if (n === 0) { setPanel(false); if (onlyBtn.getAttribute("aria-pressed") === "true") onlyBtn.click(); }
    onlyBtn.disabled = n === 0 && onlyBtn.getAttribute("aria-pressed") !== "true";
    document.getElementById("tray-count").textContent = n;
    document.getElementById("tray-title").textContent = n === 1 ? t("one_selected", "1 proposal on your shortlist") : t("n_selected", "{count} proposals on your shortlist", { count: n });
    document.getElementById("tray-names").textContent = state.order.map(function (s) { return pad(info[s].n) + " " + info[s].title; }).join(" · ");

    list.innerHTML = state.order.map(function (s, i) {
      var p = info[s];
      return '<li data-slug="' + esc(s) + '"><span class="name">' + esc(p.title) + ' <small>#' + pad(p.n) + '</small></span>' +
        '<button type="button" class="icon-btn" data-move="-1" aria-label="' + esc(t("move_up", "Move {title} up", { title: p.title })) + '"' + (i === 0 ? " disabled" : "") + '>↑</button>' +
        '<button type="button" class="icon-btn" data-move="1" aria-label="' + esc(t("move_down", "Move {title} down", { title: p.title })) + '"' + (i === n - 1 ? " disabled" : "") + '>↓</button>' +
        '<button type="button" class="icon-btn" data-remove="1" aria-label="' + esc(t("remove", "Remove {title} from the shortlist", { title: p.title })) + '">✕</button></li>';
    }).join("");
    updateEmail();
    updateTrayHeight();
  }

  window.addEventListener("resize", updateTrayHeight);
  render();
})();

/* >>> r2-links (Endurance & Co) */
(function () {
  var LOGOS = "/logos/", R1 = "/propuestas/";
  function el(tag, attrs, text) { var n = document.createElement(tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n; }
  function link(cls, href, strong, small) {
    var a = el("a", { "class": cls, href: href });
    a.appendChild(el("strong", {}, strong));
    if (small) a.appendChild(el("span", {}, small));
    return a;
  }
  function run() {
    var cta = document.querySelector(".hero .cta");
    if (cta && !document.querySelector(".r2-more")) {
      var box = el("div", { "class": "r2-more", role: "group", "aria-label": "También en esta ronda" });
      box.appendChild(link("r2-link r2-link--logos", LOGOS, "Logo y eslogan: ocho ideas", "Símbolos, nombre y frases para elegir"));
      box.appendChild(link("r2-link r2-link--r1", R1, "Ver la ronda 1 (seis propuestas)", "Las seis webs de la primera ronda"));
      cta.parentNode.insertBefore(box, cta.nextSibling);
    }
    var nav = document.querySelector(".top-nav ul");
    if (nav && !nav.querySelector(".r2-nav")) {
      var li = el("li"); li.appendChild(el("a", { "class": "r2-nav", href: LOGOS }, "Logo y eslogan"));
      nav.insertBefore(li, nav.lastElementChild);
    }
    var cards = document.getElementById("cards");
    if (cards && !document.querySelector(".r2-grid-legend")) {
      var lg = el("div", { "class": "r2-grid-legend", "aria-hidden": "true" });
      lg.appendChild(el("span", {}, "Fondo blanco"));
      lg.appendChild(el("span", {}, "Fondo oscuro"));
      cards.parentNode.insertBefore(lg, cards);
      var rows = el("p", { "class": "r2-grid-note" }, "Arriba, la distribución de Constancia; abajo, la de De 0 a 100. A la izquierda, fondo blanco; a la derecha, fondo oscuro.");
      lg.parentNode.insertBefore(rows, lg);
    }
    var lede = document.querySelector("#compare .lede");
    if (lede && !document.querySelector(".r2-note")) {
      var p = el("p", { "class": "r2-note" }, "Aparte de la web: ");
      p.appendChild(el("a", { href: LOGOS }, "logo y eslogan, ocho ideas →"));
      p.appendChild(document.createTextNode(" · "));
      p.appendChild(el("a", { href: R1 }, "la ronda 1 (seis propuestas) →"));
      lede.parentNode.insertBefore(p, lede.nextSibling);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
/* <<< r2-links */
