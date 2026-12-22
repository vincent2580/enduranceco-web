/* Shared "Por confirmar" review layer.
 * Copy to <site-root>/propuestas/globalsys/shared/confirm/confirm.js and include on every proposal page:
 *   <script src="/propuestas/globalsys/shared/confirm/confirm.js" defer></script>   (it injects its own CSS)
 * Mark any client name, certification, number or quote that is not yet confirmed for public use with
 *   data-confirm="<short reason, e.g. 'Client name: naming permission to confirm'>"
 * Optional: data-confirm-group="Clients" | "Credentials" | "Numbers" | "Quotes" | "Projects" (groups the checklist);
 *   data-confirm-label="<short name>" (the checklist row text; otherwise the element's visible text, cut at 70 chars).
 * The reason lives ONLY in the attribute: never repeat sourcing wording ("in our records", "listed on the old site")
 * in visible copy. For repeated items (looping tickers) mark one copy; clones get aria-hidden and no data-confirm.
 * Options (attributes on the <script> tag):
 *   data-note="..."             the panel's intro sentence (default: a generic "needs a yes before it goes live" note)
 *   data-hero="top"             id of the hero; the pill appears once it is out of view (no such id = always shown)
 *   data-form="#contact form"   the pill steps aside while this is on screen ("none" = never)
 * The pill (bottom-RIGHT, appears once the hero is out of view) shows the count and toggles:
 *   - outlines + a small "?" tag on every marked element, and
 *   - a checklist panel (grouped, each row jumps to its element).
 * ?confirm=1 starts it ON (review/QA). window.__confirm = {count, on, items, rescan} for QA.
 * Hash-routed pages / SPAs (added 10 Dec 2026, Synaptic sign-in run): the marks are collected at load; when the page
 * re-renders, call window.__confirm.rescan() after the new screen is in the DOM. It re-collects [data-confirm],
 * updates the count, the checklist, the hero/form watchers and window.__confirm, and returns the new count. It also
 * runs by itself on every `hashchange` (right away and again after 350 ms, for short route transitions):
 *   data-rescan="off"           turn the automatic hashchange re-scan off (call rescan() yourself)
 * Never re-inject the script per route (it stacks styles and listeners). Every element with data-confirm is
 * counted, hidden ones too: render only the active screen, or keep inactive screens' reasons out of data-confirm.
 * Short single-screen pages (forms, sign-in): use data-hero="none" (any id that does not exist) so the pill shows at
 * once; with "top" it stays hidden while #top never scrolls out of view.
 * The page must leave the bottom-right corner (right 16px, bottom 16px, ~44px tall) free for this pill. It steps aside while a
 * form field has focus or #contact's form is on screen, and shrinks to a "? N" badge on scroll down and at <= 400px (round 12 QA).
 * An always-shown pill can sit over the last field or a password eye on short phone form screens: lift it there with
 * --confirm-bottom (e.g. the height of the form's bottom block) or keep ~72 px free at the page foot.
 */
(function () {
  var d = document, html = d.documentElement;
  var me = d.currentScript || d.querySelector('script[src*="confirm/confirm.js"]');
  function opt(n, f) { var v = me && me.getAttribute(n); return v === null || v === undefined || v === '' ? f : v; }
  var NOTE = opt('data-note', 'Datos que necesitan su visto bueno (y, para nombres de clientes, su permiso) antes de publicarse. Pulse una fila para ir a ese punto.');
  var HERO = opt('data-hero', 'top'), FORM = opt('data-form', '#contact form'), RESCAN = opt('data-rescan', 'hash');
  var css = '' +
    '.cf-pill{position:fixed;right:16px;bottom:calc(16px + var(--confirm-bottom,0px));z-index:2147483000;display:none;align-items:center;gap:8px;' +
    'font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1B1405;background:#F2C14E;border:0;border-radius:999px;padding:10px 14px;min-height:40px;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.35);cursor:pointer}' +
    '.cf-pill.cf-show{display:inline-flex}.cf-pill.cf-show.cf-away{display:none}' +
    '.cf-pill.cf-compact{padding:9px;gap:0}.cf-pill.cf-compact .cf-t{display:none}' +
    '@media (max-width:400px){.cf-pill{padding:9px;gap:0}.cf-pill .cf-t{display:none}}' +
    '.cf-pill .cf-q{display:none;font-weight:700;margin-right:4px}.cf-pill.cf-compact .cf-q{display:inline}@media (max-width:400px){.cf-pill .cf-q{display:inline}}' +
    '.cf-pill:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.cf-pill b{display:inline-grid;place-items:center;min-width:22px;height:22px;border-radius:11px;background:#1B1405;color:#F2C14E;font-size:12px;padding:0 6px}' +
    'html.confirm-on [data-confirm]{outline:1.5px dashed #F2C14E !important;outline-offset:3px;border-radius:2px}' +
    'html.confirm-on [data-confirm]:not(img):not(svg):not(input):not(textarea)::after{content:"?";display:inline-grid;place-items:center;width:16px;height:16px;margin-left:4px;' +
    'border-radius:8px;background:#F2C14E;color:#1B1405;font:700 12px/1 system-ui,sans-serif;vertical-align:super}' +
    '.cf-panel{position:fixed;right:16px;bottom:calc(68px + var(--confirm-bottom,0px));z-index:2147483000;width:min(380px,calc(100vw - 32px));max-height:min(60vh,520px);overflow:auto;' +
    'background:#FFFBEF;color:#1B1405;border:1px solid #E5C670;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.4);padding:14px 16px;font:400 13px/1.45 system-ui,sans-serif}' +
    '.cf-panel[hidden]{display:none}.cf-panel h2{font:600 14px/1.3 system-ui,sans-serif;margin:0 0 4px}.cf-panel p.cf-note{margin:0 0 10px;color:#5A4A1E;font-size:12px}' +
    '.cf-panel h3{font:600 12px/1.3 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#7A5A00;margin:12px 0 4px}' +
    '.cf-panel ul{list-style:none;margin:0;padding:0}.cf-panel li{margin:0;border-top:1px solid #F0E2B6}' +
    '.cf-panel button.cf-row{all:unset;box-sizing:border-box;display:block;width:100%;padding:7px 2px;cursor:pointer;font:400 13px/1.4 system-ui,sans-serif;color:#1B1405}' +
    '.cf-panel button.cf-row:hover,.cf-panel button.cf-row:focus-visible{background:#FBEFC8;outline:none}.cf-panel .cf-what{font-weight:600}.cf-panel .cf-why{display:block;color:#5A4A1E;font-size:12px}';
  function init() {
    var items = [];
    var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
    var on = /[?&]confirm=1\b/.test(location.search);
    var pill = d.createElement('button'); pill.type = 'button'; pill.className = 'cf-pill';
    pill.setAttribute('aria-expanded', 'false'); pill.setAttribute('aria-controls', 'cf-panel');
    var panel = d.createElement('div'); panel.id = 'cf-panel'; panel.className = 'cf-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Puntos por confirmar');
    panel.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.cf-row'); if (!b) return;
      var el = items[+b.getAttribute('data-i')]; if (!el) return;
      setOn(true); el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
    pill.addEventListener('click', function () {
      var open = panel.hidden; panel.hidden = !open; pill.setAttribute('aria-expanded', String(open)); if (open) setOn(true);
    });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; pill.setAttribute('aria-expanded', 'false'); pill.focus(); } });
    function setOn(v) { on = v; html.classList.toggle('confirm-on', v); api.on = v; }
    d.body.appendChild(panel); d.body.appendChild(pill);
    var api = window.__confirm = { count: 0, on: on, items: [], rescan: function () { return rescan(false); } };
    // Round-12 QA: never cover the contact form. Step aside while a field has focus or while #contact's form is on
    // screen; shrink to a count badge on scroll down, grow back on scroll up.
    var away = { typing: false, contact: false };
    function applyAway() { pill.classList.toggle('cf-away', away.typing || away.contact); if (away.typing || away.contact) { panel.hidden = true; pill.setAttribute('aria-expanded', 'false'); } }
    function isField(n) { return n && n.nodeType === 1 && (n.isContentEditable || /^(TEXTAREA|SELECT)$/.test(n.tagName) || (n.tagName === 'INPUT' && !/^(button|submit|reset|checkbox|radio|hidden)$/i.test(n.type || ''))); }
    var listening = false, formIO = null, heroIO = null;
    function listen() {
      if (listening) return; listening = true;
      d.addEventListener('focusin', function (e) { if (isField(e.target) && !panel.contains(e.target)) { away.typing = true; applyAway(); } });
      d.addEventListener('focusout', function () { away.typing = false; applyAway(); });
      var lastY = window.scrollY || 0;
      window.addEventListener('scroll', function () { var y = window.scrollY || 0; if (Math.abs(y - lastY) < 24) return; pill.classList.toggle('cf-compact', y > lastY && panel.hidden); lastY = y; }, { passive: true });
    }
    function watch() {
      if (formIO) { formIO.disconnect(); formIO = null; }
      if (heroIO) { heroIO.disconnect(); heroIO = null; }
      away.contact = false; applyAway();
      if (!items.length) { pill.classList.remove('cf-show'); panel.hidden = true; pill.setAttribute('aria-expanded', 'false'); return; }
      listen();
      var cform = null; try { cform = FORM === 'none' ? null : (d.querySelector(FORM) || d.getElementById('contact')); } catch (e) { cform = null; }
      if (cform && 'IntersectionObserver' in window) { formIO = new IntersectionObserver(function (es) { es.forEach(function (en) { away.contact = en.isIntersecting; applyAway(); }); }); formIO.observe(cform); }
      var hero = d.getElementById(HERO);
      if (!hero || !('IntersectionObserver' in window) || on) { pill.classList.add('cf-show'); return; }
      heroIO = new IntersectionObserver(function (es) { es.forEach(function (en) { pill.classList.toggle('cf-show', !en.isIntersecting || on); if (en.isIntersecting && !on) { panel.hidden = true; pill.setAttribute('aria-expanded', 'false'); } }); }, { threshold: 0.15 });
      heroIO.observe(hero);
    }
    function render() {
      pill.innerHTML = '<span class="cf-q" aria-hidden="true">?</span><span class="cf-t">Por confirmar</span> <b>' + items.length + '</b>';
      pill.setAttribute('aria-label', 'Por confirmar: ' + items.length + ' puntos');
      var groups = {};
      items.forEach(function (el, i) {
        var g = el.getAttribute('data-confirm-group') || 'Other';
        (groups[g] = groups[g] || []).push({ el: el, i: i });
      });
      var h = '<h2>Revisión del prototipo: ' + items.length + ' puntos por confirmar</h2><p class="cf-note">' + esc(NOTE) + '</p>';
      Object.keys(groups).forEach(function (g) {
        h += '<h3>' + g + '</h3><ul>';
        groups[g].forEach(function (o) {
          var what = (o.el.getAttribute('data-confirm-label') || o.el.innerText || o.el.textContent || o.el.getAttribute('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 70);
          h += '<li><button type="button" class="cf-row" data-i="' + o.i + '"><span class="cf-what">' + esc(what || '(item)') + '</span><span class="cf-why">' + esc(o.el.getAttribute('data-confirm')) + '</span></button></li>';
        });
        h += '</ul>';
      });
      panel.innerHTML = h;
    }
    // Collect [data-confirm] (again), refresh pill, checklist, watchers and window.__confirm. Returns the count.
    // An explicit rescan() puts a removed pill/panel back (e.g. after <body> was re-rendered). The automatic hashchange
    // re-scan does not: a page that removed the pill on purpose (the old "re-inject the script per route" workaround)
    // retires this instance instead, so the new copy owns the pill.
    var retired = false;
    function rescan(auto) {
      if (retired) return api.count;
      if (!pill.isConnected) {
        if (auto) { retired = true; window.removeEventListener('hashchange', onHash); if (formIO) formIO.disconnect(); if (heroIO) heroIO.disconnect(); return api.count; }
        d.body.appendChild(pill);
      }
      if (!panel.isConnected) d.body.appendChild(panel);
      if (!st.isConnected) d.head.appendChild(st);
      items = Array.prototype.slice.call(d.querySelectorAll('[data-confirm]'));
      render();
      api.count = items.length;
      api.items = items.map(function (e) { return e.getAttribute('data-confirm'); });
      watch();
      return items.length;
    }
    function onHash() { setTimeout(function () { rescan(true); }, 0); setTimeout(function () { rescan(true); }, 350); }
    rescan(false);
    setOn(on);
    if (RESCAN !== 'off') window.addEventListener('hashchange', onHash);
  }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
