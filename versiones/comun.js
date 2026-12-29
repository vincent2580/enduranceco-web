/* Versiones de la portada: el formulario. Llega a «Clientes» de la Bitácora (desde la vista previa, como «Prueba»).
   window.marcas() lo define cada versión: lista de frases cortas con lo que el visitante ha contestado en la página. */
(function () {
  'use strict';
  var f = document.querySelector('[data-ficha]'); if (!f) return;
  var aviso = f.querySelector('.aviso'), btn = f.querySelector('[type="submit"]');
  var MAL = 'No se ha podido enviar. Prueba otra vez en un momento o escribe a info@enduranceco.es.';
  function id() { return crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) { return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); }); }
  function mira(i) {
    var ok = i.checkValidity() && i.value.trim() !== '', m = i.parentNode.querySelector('.mal');
    i.setAttribute('aria-invalid', ok ? 'false' : 'true'); m.hidden = ok; return ok;
  }
  var campos = [].slice.call(f.querySelectorAll('.campo input'));
  campos.forEach(function (i) {
    i.addEventListener('blur', function () { if (i.value) mira(i); });
    i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') mira(i); });
  });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (btn.disabled) return;
    var mal = campos.filter(function (i) { return !mira(i); })[0], ac = f.elements.acepto;
    if (mal) { aviso.textContent = 'Falta algún dato. Lo tienes marcado arriba.'; mal.focus(); return; }
    if (!ac.checked) { aviso.textContent = 'Marca la casilla de privacidad para que podamos contactarte.'; ac.focus(); return; }
    var d = { nombre: f.elements.nombre.value.trim(), telefono: f.elements.telefono.value.trim(), correo: f.elements.correo.value.trim(), interes: window.interes ? window.interes() : [],
      marcado: (window.marcas ? window.marcas() : []).slice(0, 24).map(function (t) { return t.slice(0, 200); }), acepto: true, web: f.elements.web.value, request_id: id() };
    btn.disabled = true; aviso.textContent = 'Enviando…';
    fetch('https://bitacora.enduranceco.es/api/publico/contacto', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) throw 0; aviso.textContent = 'Recibido, ' + d.nombre.split(' ')[0] + '. Te contactamos Vincent o Alejandro.'; f.reset(); })
      .catch(function () { aviso.textContent = MAL; }).then(function () { btn.disabled = false; });
  });
})();
