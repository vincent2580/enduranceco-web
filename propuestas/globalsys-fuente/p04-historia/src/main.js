import './style.css';
import { C, setContent, resetConfirm, icon, CTA } from './util.js';
import { story, CHAPTERS } from './story.js';
import * as P from './pages.js';
import { startStory, stopStory, scrollToChapter, currentChapter } from './motion.js';

const TITLE = document.title;
const NAV = [['Productos', '#/productos'], ['Para quién', '#/para-quien'], ['Demo', '#/demo'], ['Nosotros', '#/nosotros']];
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let mode = null, toastT;

export function toast(t) {
  const el = $('#toast'); el.textContent = t; el.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3600);
}

function shell() {
  const logo = (w) => `<img src="/propuestas/globalsys/logo/l2-oscuro.svg" alt="GlobalSys" width="${w}">`;
  const chaps = CHAPTERS.map(([id, n], i) => `<li><a href="#/${i ? `capitulo/${id}` : ''}" data-c="${id}"><i><b></b></i><span>${n}</span></a></li>`).join('');
  $('#app').innerHTML = `
  <header class="hd"><a class="hd__logo" href="#/">${logo(180)}</a>
    <nav class="hd__nav" aria-label="Principal">${NAV.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</nav>
    <a class="btn hd__cta" href="#/contacto">${CTA}</a>
    <button class="hd__menu" type="button" aria-label="Abrir menú">${icon('menu', 24)}</button></header>
  <nav class="film" aria-label="Capítulos"><ol>${chaps}</ol><button type="button" class="film__now" aria-label="Abrir el índice de capítulos"><span></span></button></nav>
  <main id="main" tabindex="-1"></main>
  <footer class="ft"><div class="wrap"><a href="#/">${logo(204)}</a><p>${C.empresa.resumen_corto}<br>${C.contacto.correo}</p>
    <nav aria-label="Pie">${NAV.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}<a href="#/contacto">Contacto</a></nav>
    <p class="ft__d">${C.sitio.pie}<br>Logo: propuesta de renovación (borrador)</p></div></footer>
  <dialog class="mn" aria-label="Menú"><div class="mn__h">${logo(170)}<button type="button" class="hd__menu" data-close aria-label="Cerrar menú">${icon('x', 24)}</button></div>
    <nav aria-label="Menú">${NAV.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}<a href="#/contacto">Contacto</a></nav>
    <a class="btn btn--main" href="#/contacto">${CTA}</a>
    <p class="mn__k">La historia</p><ol>${CHAPTERS.slice(1).map(([id, n]) => `<li><a href="#/capitulo/${id}">${n}</a></li>`).join('')}</ol>
    <p class="fine">${C.sitio.pie}</p></dialog>`;
  const mn = $('.mn');
  const open = () => mn.showModal();
  $('.hd > .hd__menu').onclick = open; $('.film__now').onclick = open;
  mn.addEventListener('click', (e) => { if (e.target === mn || e.target.closest('a,[data-close]')) mn.close(); });
}

/* the header button turns orange only while no other main button is on screen: one accent per view */
let ctaIO;
function watchCta() {
  ctaIO?.disconnect();
  const seen = new Set(), hd = $('.hd__cta');
  const set = () => hd.classList.toggle('btn--main', seen.size === 0);
  ctaIO = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); set(); });
  $$('#main [data-cta]').forEach((b) => ctaIO.observe(b)); set();
}

export const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };

function openProfile(id) {
  const ps = $$('.panel'); if (!ps.some((p) => p.dataset.p === id)) return;
  ps.forEach((p) => { const on = p.dataset.p === id; p.classList.toggle('is-on', on); $('.panel__b', p).setAttribute('aria-expanded', on); });
}

let first = true;
function route() {
  const [a = '', b = ''] = location.hash.replace(/^#\/?/, '').split('/');
  const main = $('#main');
  let chapter = null;
  if (a === '' || a === 'inicio') chapter = 'inicio';
  else if (a === 'capitulo') chapter = CHAPTERS.some((c) => c[0] === b) ? b : 'inicio';
  else if (a === 'para-quien') chapter = 'perfiles';
  else if (a === 'contacto') chapter = 'contacto';
  let html = null;
  if (!chapter) {
    resetConfirm();
    html = a === 'productos' ? (b ? P.producto(b) : P.productos()) : a === 'demo' ? P.demo() : a === 'nosotros' ? P.nosotros() : null;
    if (!html) chapter = 'inicio';
  }
  const cut = (fn) => {                      // a short "film cut" instead of flying across thousands of pixels
    if (first || matchMedia('(prefers-reduced-motion: reduce)').matches) { fn(); return; }
    const v = $('#veil'); v.classList.add('on');
    setTimeout(() => { fn(); requestAnimationFrame(() => v.classList.remove('on')); }, 170);
  };
  const active = chapter ? (chapter === 'perfiles' ? '#/para-quien' : '') : `#/${a}`;
  $$('.hd__nav a, .mn nav a').forEach((l) => { if (l.getAttribute('href') === active) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
  document.body.classList.toggle('is-page', !chapter);

  if (chapter) {
    cut(() => {
      if (mode !== 'story') {
        resetConfirm(); main.innerHTML = story(); mode = 'story';
        bindStory(main); startStory(main); watchCta(); window.__confirm?.rescan();
      }
      if (a === 'para-quien' && b) openProfile(b);
      scrollToChapter(chapter);
      document.title = TITLE;
    });
  } else {
    const same = mode === 'demo' && a === 'demo';
    const paint = () => {
      const boot = first;
      if (!same) { stopStory(); main.innerHTML = html; mode = a; delete document.body.dataset.now; window.scrollTo(0, 0); }
      if (a === 'demo') P.mountDemo(main, Math.min(3, Math.max(0, (parseInt(b, 10) || 1) - 1)), go, toast);
      if (!same) { watchCta(); window.__confirm?.rescan(); if (!boot) main.focus({ preventScroll: true }); }
      document.title = `${$('h1', main).textContent.trim()} · ${TITLE}`;
    };
    if (same) paint(); else cut(paint);
  }
  first = false;
}

function bindStory(root) {
  $$('.panel__b', root).forEach((b) => b.addEventListener('click', () => openProfile(b.closest('.panel').dataset.p)));
  if (matchMedia('(hover: hover)').matches) $$('.panel', root).forEach((p) => {
    let t; p.addEventListener('mouseenter', () => { t = setTimeout(() => openProfile(p.dataset.p), 140); }); p.addEventListener('mouseleave', () => clearTimeout(t));
  });
  const f = $('.form', root), m = C.contacto.formulario;
  const check = (el) => {
    const e = $(`#${el.id}-e`, root), v = el.value.trim();
    const msg = el.required && !v ? m.error_requerido : el.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v) ? m.error_email : '';
    e.textContent = msg; e.hidden = !msg;
    if (msg) { el.setAttribute('aria-describedby', e.id); el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-describedby'); el.removeAttribute('aria-invalid'); }
    return !msg;
  };
  const els = $$('input,select,textarea', f);
  els.forEach((el) => el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) check(el); }));   // no checks on blur: the button would move under the pointer
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = els.filter((el) => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    f.innerHTML = `<div class="ok" tabindex="-1">${icon('check', 34)}<h3>Demo: no se ha enviado nada</h3><p><b>${m.exito_titulo}.</b> ${m.exito_texto}</p></div>`;
    $('.ok', f).focus({ preventScroll: true });
  });
}

function boot() {
  setContent(window.GS_CONTENT);
  history.scrollRestoration = 'manual';
  shell(); route();
  window.addEventListener('hashchange', route);
  document.addEventListener('click', (e) => {
    const l = e.target.closest('a[href^="#"]'); if (!l) return;
    if (l.hasAttribute('data-skip')) { e.preventDefault(); $('#main').focus(); return; }
    if (l.getAttribute('href') === location.hash || (l.getAttribute('href') === '#/' && !location.hash)) { e.preventDefault(); route(); }   // same hash: jump again
  });
  let last = '';
  const strip = () => {
    if (mode !== 'story') { last = ''; delete document.body.dataset.now; return; }
    const now = currentChapter(); if (!now || now === last) return; last = now; document.body.dataset.now = now;
    const i = CHAPTERS.findIndex((c) => c[0] === now);
    $('.film__now span').textContent = i ? `${i}/7 · ${CHAPTERS[i][2] || CHAPTERS[i][1]}` : '';
    $$('.film [data-c]').forEach((x) => { if (x.dataset.c === now) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
  };
  window.addEventListener('scroll', strip, { passive: true }); strip();
}
if (window.GS_CONTENT) boot(); else document.addEventListener('DOMContentLoaded', boot);
