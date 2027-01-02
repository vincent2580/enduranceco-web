/* Barra de la vista previa de los CRM: cambiar entre diseños, señalar cambios y copiarlo todo para pegarlo en el chat.
   Solo se carga en la vista previa, nunca en la web publicada.
   window.VISTA = { crm, color, opciones: [{ id, titulo, ver: '#/ruta', elegir: [{ k: '1', n: 'Gris claro', rec: true }] }] }
   El diseño k de la opción id se activa con <html data-op-id="k">: los estilos de cada uno van en su hoja. */
(function () {
  if (window.__vista) return; window.__vista = 1;
  var V = window.VISTA || {}, OP = V.opciones || [], LLAVE = 'vista-' + (V.crm || 'crm'), raiz = document.documentElement;
  var S = { e: {}, c: [], g: '' }, abierta = false, mini = false, modo = false, nuevo = null, copiado = '';
  try { S = Object.assign(S, JSON.parse(sessionStorage.getItem(LLAVE) || '{}')); } catch (e) { /* sin memoria */ }
  var guarda = function () { try { sessionStorage.setItem(LLAVE, JSON.stringify(S)); } catch (e) { /* sin memoria */ } };
  var rec = function (o) { return (o.elegir.find(function (x) { return x.rec; }) || o.elegir[0]).k; };
  var aplica = function () { OP.forEach(function (o) { raiz.setAttribute('data-op-' + o.id, S.e[o.id] || rec(o)); }); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var limpio = function (t, n) { t = (t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trim() + '…' : t; };
  aplica();

  var host = document.createElement('div'); host.id = 'vista-barra';
  host.style.cssText = 'all:initial;position:fixed;inset:auto 0 0 0;height:0;z-index:2147483000;pointer-events:auto';
  var R = host.attachShadow({ mode: 'open' });
  var css = ':host{--a:' + (V.color || '#00658f') + '}*{box-sizing:border-box;margin:0;font-family:Inter,Manrope,system-ui,sans-serif}button,textarea{font:inherit;color:inherit}button{border:0;background:none;cursor:pointer}' +
    ':focus-visible{outline:2px solid #3fd0ff;outline-offset:2px}.b{position:fixed;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:3px;padding:4px;border-radius:99px;background:#0b1220;color:#fff;font-size:13px;box-shadow:0 8px 28px -8px rgba(11,18,32,.6),0 0 0 1px rgba(255,255,255,.12);white-space:nowrap}' +
    '.b button{height:34px;padding:0 13px;border-radius:99px;font-weight:500;display:flex;align-items:center;gap:7px}.b button:hover{background:rgba(255,255,255,.12)}.b [aria-pressed=true],.b [aria-pressed=true]:hover{background:#fff;color:#0b1220}.b em{font-style:normal;font-size:12px;min-width:18px;line-height:18px;text-align:center;border-radius:9px;background:#3fd0ff;color:#0b1220;padding:0 5px;font-weight:600}.b .t{padding:0 6px 0 12px;color:#b4c0d1}.b .x{width:34px;padding:0;justify-content:center}' +
    '.p{position:fixed;left:50%;bottom:calc(64px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(460px,calc(100vw - 20px));max-height:min(62vh,560px);overflow-y:auto;background:#fff;color:#0e1a33;border-radius:16px;padding:16px;font-size:14px;line-height:1.45;box-shadow:0 18px 50px -14px rgba(11,18,32,.5),0 0 0 1px #d5deea}' +
    'h2{font-size:15px;font-weight:600;margin-bottom:10px}h3{font-size:13px;font-weight:600;margin:16px 0 7px}.o{padding:10px 0;border-top:1px solid #e3eaf2}.o:first-of-type{border:0;padding-top:0}.o p{display:flex;justify-content:space-between;gap:10px;font-weight:500;margin-bottom:7px}.o p button{color:var(--a);font-size:13px}.s{display:flex;flex-wrap:wrap;gap:6px}.s button{min-height:34px;padding:5px 12px;border-radius:10px;background:#e9eef4;text-align:left;font-size:13px}.s button:hover{background:#dbe4ee}.s [aria-pressed=true],.s [aria-pressed=true]:hover{background:var(--a);color:#fff}.s small{opacity:.8}' +
    'ul{list-style:none;padding:0}li{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid #e3eaf2}li:first-child{border:0}li>div{flex:1;min-width:0}li small{display:block;color:#51607a;font-size:12.5px}li button{color:#51607a;font-size:13px;padding:2px 6px;border-radius:6px}li button:hover{background:#e9eef4}.n{flex:none;width:21px;height:21px;border-radius:50%;background:var(--a);color:#fff;font-size:12px;font-weight:600;display:grid;place-items:center}' +
    'textarea{display:block;width:100%;border:0;border-radius:10px;background:#e9eef4;padding:9px 12px;resize:vertical;font-size:14px;min-height:42px}textarea:focus{background:#fff;box-shadow:inset 0 0 0 2px var(--a);outline:0}.f{display:flex;justify-content:flex-end;gap:7px;margin-top:10px}.k{height:38px;padding:0 15px;border-radius:10px;background:var(--a);color:#fff;font-weight:600;font-size:14px}.k:disabled{opacity:.45;cursor:default}.k.l{background:#e9eef4;color:#0e1a33}.v{color:#51607a;font-size:13px}' +
    '.m{position:fixed;pointer-events:none;border:2px solid #ff5a3c;border-radius:8px;background:rgba(255,90,60,.1);transition:all .08s}.g{position:fixed;width:min(320px,calc(100vw - 20px));background:#fff;color:#0e1a33;border-radius:14px;padding:13px;font-size:14px;box-shadow:0 18px 50px -14px rgba(11,18,32,.55),0 0 0 1px #d5deea}.g p{font-size:13px;color:#51607a;margin-bottom:8px}' +
    '@media(max-width:640px){.b .t{display:none}.b button{padding:0 11px}.b{bottom:calc(66px + env(safe-area-inset-bottom))}.p{bottom:calc(118px + env(safe-area-inset-bottom))}textarea{font-size:16px}}';
  R.innerHTML = '<style>' + css + '</style><div class="m" hidden></div><div id="c"></div><div id="g"></div>';
  var C = R.getElementById('c'), G = R.getElementById('g'), M = R.querySelector('.m');

  var ruta = function () { return location.hash || '#/'; };
  var pantalla = function () { var h = document.querySelector('main h1, h1'); return limpio(h && h.textContent, 60) || ruta(); };
  function texto() {
    var l = ['Cambios para el CRM ' + (V.crm || ''), ''];
    if (OP.length) { l.push('Opciones elegidas'); OP.forEach(function (o, i) { var k = S.e[o.id] || rec(o), x = o.elegir.find(function (y) { return y.k === k; }) || {}; l.push((i + 1) + '. ' + o.titulo + ': ' + k + ', ' + x.n + (S.e[o.id] ? '' : ' (sin tocar, tu recomendación)')); }); l.push(''); }
    if (S.c.length) { l.push('Cambios señalados'); S.c.forEach(function (c, i) { l.push((i + 1) + '. En «' + c.p + '» (' + c.r + '), ' + c.d + ': ' + c.t); }); l.push(''); }
    if (S.g.trim()) l.push('Comentario general', S.g.trim(), '');
    return l.join('\n').trim();
  }
  var hay = function () { return S.c.length + Object.keys(S.e).length + (S.g.trim() ? 1 : 0); };
  function pinta() {
    if (mini) { C.innerHTML = '<div class="b"><button data-a="mini" aria-label="Abrir la barra de la vista previa">Vista previa' + (hay() ? ' <em>' + hay() + '</em>' : '') + '</button></div>'; return; }
    var h = '';
    if (abierta) {
      h = '<section class="p" role="dialog" aria-label="Cambios y opciones">';
      if (OP.length) h += '<h2>Diseños para elegir</h2>' + OP.map(function (o, i) { var k = S.e[o.id] || rec(o); return '<div class="o"><p>' + esc(o.titulo) + (o.ver && ruta().indexOf(o.ver) ? '<button data-a="ver" data-v="' + i + '">Ir a verlo</button>' : '') + '</p><div class="s" role="group" aria-label="' + esc(o.titulo) + '">' + o.elegir.map(function (x) { return '<button data-a="op" data-v="' + i + '|' + esc(x.k) + '" aria-pressed="' + (x.k === k) + '">' + esc(x.k + ' · ' + x.n) + (x.rec ? ' <small>(recomendada)</small>' : '') + '</button>'; }).join('') + '</div></div>'; }).join('');
      h += '<h' + (OP.length ? '3' : '2') + '>Cambios señalados</h' + (OP.length ? '3' : '2') + '>' + (S.c.length ? '<ul>' + S.c.map(function (c, i) { return '<li><span class="n">' + (i + 1) + '</span><div>' + esc(c.t) + '<small>' + esc(c.p + ', ' + c.d) + '</small></div><button data-a="quita" data-v="' + i + '" aria-label="Quitar el cambio ' + (i + 1) + '">Quitar</button></li>'; }).join('') + '</ul>' : '<p class="v">Pulsa «Señalar un cambio» y toca la parte de la pantalla que quieras cambiar.</p>');
      h += '<h3>Comentario general</h3><textarea id="gen" rows="2" aria-label="Comentario general" placeholder="Lo que quieras decir de todo el CRM">' + esc(S.g) + '</textarea>' + (copiado === 'no' ? '<h3>Cópialo a mano</h3><textarea id="man" rows="5" readonly>' + esc(texto()) + '</textarea>' : '') +
        '<div class="f">' + (hay() ? '<button class="k l" data-a="vacia">Empezar de cero</button>' : '') + '<button class="k" data-a="copia"' + (hay() || OP.length ? '' : ' disabled') + '>' + (copiado === 'si' ? 'Copiado, pégalo en el chat' : 'Copiar para el chat') + '</button></div></section>';
    }
    C.innerHTML = h + '<div class="b" role="toolbar" aria-label="Vista previa"><span class="t">Vista previa</span><button data-a="abre" aria-pressed="' + abierta + '">' + (OP.length ? 'Opciones' : 'Cambios') + (hay() ? ' <em>' + hay() + '</em>' : '') + '</button><button data-a="modo" aria-pressed="' + modo + '">' + (modo ? 'Toca lo que quieras cambiar' : 'Señalar un cambio') + '</button><button class="x" data-a="mini" aria-label="Encoger la barra" title="Encoger la barra">–</button></div>';
  }
  function describe(el) {
    var t = limpio(el.getAttribute('aria-label') || el.innerText || el.getAttribute('placeholder') || el.getAttribute('alt') || el.value, 60), s = el.closest('section,article,aside,header,nav,form,dialog,[role=dialog]'), z = '';
    if (s && s !== el) { var h = s.querySelector('h1,h2,h3'); z = limpio(s.getAttribute('aria-label') || (h && h.textContent), 50); }
    return (t ? '«' + t + '»' : 'esta zona') + (z && z !== t ? ' (en ' + z + ')' : '');
  }
  function fin() { modo = false; M.hidden = true; raiz.style.cursor = ''; }
  function caja(x, y) {
    G.innerHTML = '<form class="g"><p>' + esc(nuevo.d) + '</p><textarea rows="3" aria-label="Qué quieres cambiar" placeholder="Qué quieres cambiar aquí"></textarea><div class="f"><button type="button" class="k l" data-a="no">Cancelar</button><button class="k">Añadir</button></div></form>';
    var f = G.firstChild, b = f.getBoundingClientRect(); f.style.left = Math.max(10, Math.min(x, innerWidth - b.width - 10)) + 'px'; f.style.top = Math.max(10, Math.min(y + 12, innerHeight - b.height - 70)) + 'px'; f.querySelector('textarea').focus();
  }
  var A = {
    abre: function () { abierta = !abierta; copiado = ''; fin(); }, mini: function () { mini = !mini; abierta = false; fin(); },
    modo: function () { if (modo) fin(); else { modo = true; abierta = false; raiz.style.cursor = 'crosshair'; } G.innerHTML = ''; },
    op: function (v) { v = v.split('|'); S.e[OP[v[0]].id] = v[1]; copiado = ''; aplica(); }, ver: function (v) { location.hash = OP[v].ver; },
    quita: function (v) { S.c.splice(v, 1); copiado = ''; }, vacia: function () { S = { e: {}, c: [], g: '' }; copiado = ''; aplica(); }, no: function () { G.innerHTML = ''; M.hidden = true; nuevo = null; },
    copia: function () { var t = texto(), mal = function () { copiado = 'no'; pinta(); var m = R.getElementById('man'); if (m) { m.focus(); m.select(); } }; try { navigator.clipboard.writeText(t).then(function () { copiado = 'si'; pinta(); }, mal); } catch (e) { mal(); } },
  };
  R.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; A[b.dataset.a](b.dataset.v); guarda(); if (b.dataset.a !== 'copia') pinta(); });
  R.addEventListener('input', function (e) { if (e.target.id === 'gen') { S.g = e.target.value; guarda(); copiado = ''; var k = R.querySelector('[data-a=copia]'); k.disabled = !hay() && !OP.length; k.textContent = 'Copiar para el chat'; } });
  R.addEventListener('submit', function (e) { e.preventDefault(); var t = G.querySelector('textarea').value.trim(); if (!t) return; nuevo.t = t; S.c.push(nuevo); copiado = ''; A.no(); guarda(); abierta = true; pinta(); });
  // Mientras se señala, los clics no llegan al CRM.
  var bajo = function (e) { var x = e.target; return x === host || x === raiz || x === document.body ? null : x; };
  window.addEventListener('pointermove', function (e) { if (!modo) return; var x = bajo(e); if (!x) { M.hidden = true; return; } var r = x.getBoundingClientRect(); M.hidden = false; M.style.cssText = 'left:' + (r.left - 3) + 'px;top:' + (r.top - 3) + 'px;width:' + (r.width + 6) + 'px;height:' + (r.height + 6) + 'px'; }, true);
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'touchstart', 'touchend'].forEach(function (n) { window.addEventListener(n, function (e) { if (modo && e.target !== host) e.stopImmediatePropagation(); }, { capture: true, passive: true }); });
  window.addEventListener('click', function (e) { if (!modo || e.target === host) return; e.preventDefault(); e.stopImmediatePropagation(); var x = bajo(e); if (!x) return; nuevo = { p: pantalla(), r: ruta(), d: describe(x) }; var r = x.getBoundingClientRect(); modo = false; raiz.style.cursor = ''; M.hidden = false; M.style.cssText = 'left:' + (r.left - 3) + 'px;top:' + (r.top - 3) + 'px;width:' + (r.width + 6) + 'px;height:' + (r.height + 6) + 'px'; pinta(); caja(e.clientX, e.clientY); }, true);
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (modo || G.firstChild)) { e.stopImmediatePropagation(); fin(); A.no(); pinta(); } }, true);
  // Lo que pasa en la barra no llega al CRM: ni sus atajos, ni cerrar ventanas, ni robar el foco.
  ['pointerdown', 'mousedown', 'pointerup', 'click', 'keydown', 'keyup', 'focusin', 'focusout', 'input', 'submit', 'wheel'].forEach(function (n) { host.addEventListener(n, function (e) { e.stopPropagation(); }); });
  window.addEventListener('focusout', function (e) { if (e.relatedTarget === host) e.stopImmediatePropagation(); }, true);
  window.addEventListener('hashchange', function () { if (abierta) pinta(); });
  // Una ventana del navegador (<dialog>) tapa lo demás: la barra se pone dentro mientras está abierta.
  var coloca = function () {
    var d = [].slice.call(document.querySelectorAll('dialog[open]')).filter(function (x) { try { return x.matches(':modal'); } catch (e) { return true; } }).pop() || document.body;
    if (host.parentNode !== d) d.appendChild(host);
    var v = document.querySelector('body > [aria-label="Vista previa"][role=note]'); if (v) v.style.display = 'none';
  };
  new MutationObserver(function () { ['aria-hidden', 'inert'].forEach(function (n) { if (host.hasAttribute(n)) host.removeAttribute(n); }); }).observe(host, { attributes: true });
  var va = function () { pinta(); coloca(); setInterval(coloca, 400); };
  if (document.body) va(); else document.addEventListener('DOMContentLoaded', va);
})();
