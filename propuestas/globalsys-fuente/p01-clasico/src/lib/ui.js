// Header behaviour: mega-menu (hover on pointer devices, click/keyboard everywhere) and the phone menu.
const mega = document.querySelector('[data-mega]');
const btn = document.querySelector('[data-mega-btn]');
const panel = document.querySelector('[data-mega-panel]');
let timer;
let porHover = false;
const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
const setMega = (open) => {
  porHover = false;
  clearTimeout(timer);
  btn.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
};
btn.addEventListener('click', () => {
  // A hover that has just opened the panel must not be undone by the click that follows it.
  if (isOpen() && porHover) { porHover = false; return; }
  setMega(!isOpen());
});
if (matchMedia('(hover: hover)').matches) {
  mega.addEventListener('pointerenter', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!isOpen()) { setMega(true); porHover = true; }
    }, 120);
  });
  mega.addEventListener('pointerleave', () => {
    clearTimeout(timer);
    timer = setTimeout(() => setMega(false), 220);
  });
}
mega.addEventListener('focusout', (e) => { if (e.relatedTarget && !mega.contains(e.relatedTarget)) setMega(false); });
document.addEventListener('click', (e) => { if (!mega.contains(e.target)) setMega(false); });
panel.addEventListener('click', (e) => { if (e.target.closest('a')) setMega(false); });

const burger = document.querySelector('[data-burger]');
const movil = document.querySelector('[data-movil]');
const setMovil = (open) => {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
  movil.hidden = !open;
  document.documentElement.classList.toggle('menu-abierto', open);
};
burger.addEventListener('click', () => setMovil(movil.hidden));
movil.addEventListener('click', (e) => { if (e.target.closest('a')) setMovil(false); });
matchMedia('(min-width: 1000px)').addEventListener('change', () => { setMovil(false); setMega(false); });

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (isOpen()) { setMega(false); btn.focus(); }
  if (!movil.hidden) { setMovil(false); burger.focus(); }
});

// Deep links to a function inside an accordion open it first.
const abrir = () => {
  const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView({ block: 'start' }); }
};
abrir();
addEventListener('hashchange', abrir);
