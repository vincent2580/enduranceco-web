// Maqueta B: subtítulos que rotan (como la presentación de Alejandro), señales SMIL hacia «CIERRE», diálogo simulado.
// ?still=1 → estado fijo para las capturas (sin animaciones a medias).
(function () {
  var still = /[?&]still=1/.test(location.search) || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (still) document.documentElement.classList.add('still');
  var words = ['talleres a dos voces', 'consultoría de 3 a 5 días', 'CRM a medida', 'IA y automatización', 'formación comercial'];
  var w = document.querySelector('[data-cy-word]');
  if (w && !still) {
    var i = 0;
    setInterval(function () {
      i = (i + 1) % words.length;
      var a = w.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.1,1)' });
      a.onfinish = function () {
        w.textContent = words[i];
        w.animate([{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
      };
    }, 2400);
  }
  document.querySelectorAll('.sig animateMotion').forEach(function (m, k) {
    if (still) { m.parentNode.style.opacity = 0; return; }
    setTimeout(function () { try { m.beginElement(); m.parentNode.classList.add('on'); } catch (e) {} }, 400 + k * 500);
  });
})();
