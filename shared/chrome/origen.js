/*!
 * origen.js — review helper for the Endurance & Co proposals.
 * Text elements carry data-src="notas" | "aprobado" | "sugerencia" (from content.json `src`).
 * With ?origen=1 in the URL, every element with data-src="sugerencia" gets a dashed outline and a small
 * legend appears at the top-left, so the owners can see which texts are suggestions (to be replaced with their
 * own words). Without the parameter this script does nothing. Include on every page:
 *   <script src="/shared/chrome/origen.js" defer></script>
 */
(function () {
  if (!/[?&]origen=1\b/.test(location.search)) return;
  var css =
    '[data-src="sugerencia"]{outline:2px dashed #E4572E !important;outline-offset:3px;}' +
    '[data-src="notas"],[data-src="aprobado"]{outline:1px dotted rgba(46,155,106,.55) !important;outline-offset:2px;}' +
    '[data-src="audio"]{outline:2px dotted #2F6FED !important;outline-offset:2px;}' +
    '#origen-legend{position:fixed;top:calc(var(--proposal-chrome-h,0px) + 8px);left:8px;z-index:2147483000;' +
    'background:#fff;color:#1a1a1a;border:1px solid #ccc;border-radius:8px;padding:8px 10px;' +
    'font:13px/1.4 system-ui,-apple-system,Segoe UI,Arial,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.15);max-width:280px}' +
    '#origen-legend b{display:block;margin-bottom:2px}' +
    '#origen-legend span{display:inline-block;width:18px;height:0;vertical-align:middle;margin-right:6px}';
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  function legend() {
    var n = document.querySelectorAll('[data-src="sugerencia"]').length;
    var box = document.createElement("div");
    box.id = "origen-legend";
    box.setAttribute("role", "note");
    box.innerHTML =
      "<b>Origen de los textos</b>" +
      '<div><span style="border-top:2px dashed #E4572E"></span>Texto sugerido, por revisar (' + n + ")</div>" +
      '<div><span style="border-top:2px dotted #2F6FED"></span>Palabras de Alejandro (audios) (' + document.querySelectorAll('[data-src="audio"]').length + ')</div>' +
      '<div><span style="border-top:1px dotted #2E9B6A"></span>Vuestras notas / textos aprobados</div>';
    document.body.appendChild(box);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", legend);
  else legend();
})();
