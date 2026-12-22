import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let mm = null, marks = [], pending = null, touched = false, watchers = [];
const token = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const topOf = (el) => (el.querySelector(':scope > .pin-spacer') || el.closest('.pin-spacer') || el).getBoundingClientRect().top + scrollY;

/* ---------- chapters: film strip, jumps ---------- */
function measure() {
  const max = ScrollTrigger.maxScroll(window);
  marks = $$('[data-ch]').map((el) => ({ id: el.dataset.ch, y: el.dataset.ch === 'inicio' ? 0 : Math.min(max, Math.round(topOf(el))) }));
  marks.forEach((m, i) => { m.end = i < marks.length - 1 ? marks[i + 1].y : max; });
  film();
}
function film() {
  const y = scrollY + 2;
  marks.forEach((m) => {
    const b = $(`.film [data-c="${m.id}"] i b`); if (!b) return;
    const p = m.end > m.y ? (y - m.y) / (m.end - m.y) : (y >= m.y ? 1 : 0);
    b.style.transform = `scaleX(${Math.max(0, Math.min(1, p)).toFixed(3)})`;
  });
}
export function currentChapter() {
  let r = marks[0]?.id; const y = scrollY + innerHeight * 0.35;
  marks.forEach((m) => { if (y >= m.y) r = m.id; }); return r;
}
export function scrollToChapter(id) { pending = id; touched = false; jump(); }
function jump() {
  if (!pending || touched) return;
  const el = document.getElementById(pending); if (!el) return;
  window.scrollTo(0, pending === 'inicio' ? 0 : Math.ceil(topOf(el)) + 1);
  ScrollTrigger.update();
  ScrollTrigger.getAll().forEach((t) => t.getTween?.()?.progress?.(1));
  window.dispatchEvent(new Event('scroll'));
}
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => window.addEventListener(e, () => { touched = true; }, { passive: true }));

/* ---------- chapter 1: PAPEL → DATOS, made of the same little squares as the illustration ---------- */
function words(stage) {
  const cv = $('.papel__cv', stage), ctx = cv.getContext('2d');
  const A = rgb(token('--gs-indigo-100')), B = rgb(token('--gs-sky'));
  let pts = [], size = 6, W = 0, H = 0;
  const offset = (el) => { let x = 0, y = 0, e = el; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
  const sample = (word, box, st) => {
    const o = document.createElement('canvas'), k = o.getContext('2d', { willReadFrequently: true });
    const w = box.offsetWidth, par = box.parentElement, shift = parseFloat(getComputedStyle(par).translate.split(' ')[1]) || 0;
    const [ox, oy0] = offset(box), pct = /%/.test(getComputedStyle(par).translate) ? par.offsetHeight * shift / 100 : shift, oy = oy0 + pct;
    k.font = '700 100px Rajdhani'; const f = 100 * w / k.measureText(word).width;
    o.width = Math.ceil(w); o.height = Math.ceil(f);
    k.font = `700 ${f}px Rajdhani`; k.textBaseline = 'alphabetic'; k.fillText(word, 0, f * 0.8);
    const d = k.getImageData(0, 0, o.width, o.height).data, out = [];
    for (let y = 0; y < o.height; y += st) for (let x = 0; x < o.width; x += st) {
      const px = Math.min(o.width - 1, Math.floor(x + st / 2)), py = Math.min(o.height - 1, Math.floor(y + st / 2));
      if (d[(py * o.width + px) * 4 + 3] > 110) out.push([ox + x, oy + box.offsetHeight - f * 0.8 + y]);
    }
    return out;
  };
  const build = () => {
    const dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = W > 960 ? Math.max(6, W / 205) : 5;
    const a = sample('PAPEL', $('.word--a', stage), size), b = sample('DATOS', $('.word--b', stage), size);
    if (!a.length || !b.length) return;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sh = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } };
    sh(a); sh(b);
    pts = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => ({ a: a[i % a.length], b: b[i % b.length], d: rnd() * 0.45, u: (rnd() - 0.5) * H * 0.55, v: (rnd() - 0.5) * W * 0.1, r: rnd() }));
  };
  const draw = (p) => {
    ctx.clearRect(0, 0, W, H);
    for (const q of pts) {
      let t = Math.max(0, Math.min(1, (p - q.d * 0.8) / 0.62)); t = t * t * (3 - 2 * t);
      const m = Math.sin(Math.PI * t), x = q.a[0] + (q.b[0] - q.a[0]) * t + q.v * m, y = q.a[1] + (q.b[1] - q.a[1]) * t + q.u * m;
      const s = size * (0.84 + m * q.r * 0.9);
      ctx.fillStyle = `rgba(${A.map((c, i) => Math.round(c + (B[i] - c) * t)).join()},${(1 - m * 0.35).toFixed(2)})`;
      ctx.fillRect(x, y, s, s);
    }
  };
  return { build, draw };
}

/* ---------- chapter 3: wireframe globe (motif) that turns with the scroll ---------- */
function globe(cv) {
  const ctx = cv.getContext('2d'), sky = rgb(token('--gs-sky')).join();
  const D = Math.PI / 180, tilt = -18 * D; let S = 0;
  const pr = (la, lo) => { const x = Math.cos(la) * Math.sin(lo), y0 = Math.sin(la), z0 = Math.cos(la) * Math.cos(lo); return [x, -(y0 * Math.cos(tilt) - z0 * Math.sin(tilt)), y0 * Math.sin(tilt) + z0 * Math.cos(tilt)]; };
  const nodes = Array.from({ length: 34 }, (_, i) => [Math.asin(1 - 2 * (i + 0.5) / 34), i * 2.39996]);
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); S = cv.clientWidth; cv.width = S * d; cv.height = S * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const draw = (rot) => {
    if (!S) size();
    const R = S / 2 - 6; ctx.clearRect(0, 0, S, S); ctx.lineWidth = 1;
    const line = (f) => { for (let i = 0; i < 60; i++) { const a = f(i / 60), b = f((i + 1) / 60); ctx.strokeStyle = `rgba(${sky},${a[2] > 0 ? 0.34 : 0.07})`; ctx.beginPath(); ctx.moveTo(S / 2 + a[0] * R, S / 2 + a[1] * R); ctx.lineTo(S / 2 + b[0] * R, S / 2 + b[1] * R); ctx.stroke(); } };
    for (let lo = 0; lo < 180; lo += 20) line((t) => pr(t * 2 * Math.PI, lo * D + rot));
    for (let la = -60; la <= 60; la += 20) line((t) => pr(la * D, t * 2 * Math.PI + rot));
    nodes.forEach(([la, lo]) => { const p = pr(la, lo + rot); if (p[2] < 0) return; ctx.fillStyle = `rgba(${sky},${0.4 + p[2] * 0.6})`; ctx.beginPath(); ctx.arc(S / 2 + p[0] * R, S / 2 + p[1] * R, 2 + p[2] * 2, 0, 7); ctx.fill(); });
  };
  return { size, draw };
}

/* ---------- chapter 2: the glowing wire ---------- */
function wire(track) {
  const svg = $('.wire', track), paths = $$('path', svg), tip = $('.wire__tip', svg);
  let len = 0, tab = [];
  const build = () => {
    const w = track.offsetWidth, hh = track.clientHeight, o = track.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${w} ${hh}`); svg.style.width = `${w}px`; svg.style.height = `${hh}px`;
    const box = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top }; };
    const intro = box($('.vida__intro', track));
    let x = intro.r - 60, y = Math.min(hh - 40, intro.b + 40), d = `M${intro.l} ${y} H${x}`;
    $$('.est', track).forEach((e) => {
      const c = box($('.est__card', e)), t = box($('.est__txt', e)), cy = (c.t + c.b) / 2, dx = (c.l - x) * 0.55;
      const by = Math.min(hh - 24, Math.max(t.b, cy) + 44);
      d += ` C${x + dx} ${y} ${c.l - dx} ${cy} ${c.l} ${cy} H${c.r} C${c.r + 30} ${cy} ${c.r + 8} ${by} ${c.r + 60} ${by} H${t.r - 70}`; x = t.r - 70; y = by;
    });
    const out = box($('.vida__out', track)), oy = (out.t + out.b) / 2; d += ` C${x + 90} ${y} ${out.l - 110} ${oy} ${out.l - 30} ${oy}`;
    paths.forEach((p) => p.setAttribute('d', d)); len = paths[0].getTotalLength(); tab = [];
    for (let i = 0; i <= 500; i++) { const q = paths[0].getPointAtLength(len * i / 500); tab.push([q.x, q.y, len * i / 500]); }
    paths.slice(1).forEach((p) => { p.style.strokeDasharray = len; });
  };
  const set = (x) => {
    let i = tab.findIndex((q) => q[0] >= x); if (i < 0) i = tab.length - 1; const q = tab[i]; if (!q) return;
    paths.slice(1).forEach((p) => { p.style.strokeDashoffset = len - q[2]; });
    tip.setAttribute('cx', q[0]); tip.setAttribute('cy', q[1]);
  };
  return { build, set };
}

const countUp = (el) => { const n = +el.dataset.n, o = { v: 0 }; el.style.minWidth = `${el.offsetWidth}px`; gsap.to(o, { v: n, duration: 1.3, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }); };

export function startStory(root) {
  stopStory();
  mm = gsap.matchMedia(root);
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)', wide: '(min-width: 1000px) and (min-height: 600px)' }, (ctx) => {
    const { motion, wide } = ctx.conditions, vida = $('.vida', root), G = globe($('.globo', root));
    root.classList.toggle('still', !motion); vida.classList.toggle('is-track', !!(motion && wide));
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: film });
    if (!motion) { G.size(); G.draw(0.9); $$('.est', root).forEach((e) => e.classList.add('is-on')); return undefined; }

    /* opening: lines rise, then the camera dives into the globe */
    gsap.from('.lock b', { yPercent: 110, duration: 1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' });
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: () => `+=${innerHeight * 0.8}`, pin: true, scrub: true } })
      .to('.hero__art img', { scale: 2.1, ease: 'power2.in', duration: 1 }, 0)
      .to('.hero__txt, .hero__cue', { autoAlpha: 0, y: -60, duration: 0.45 }, 0.08)
      .to('.hero__art', { opacity: 0, duration: 0.35 }, 0.65);

    /* chapter 1 */
    const st = $('.papel__stage', root), art = $('.papel__art', root), W = words(st), s1 = { p: 0 };
    const redraw = () => { if (!st.isConnected) return; W.build(); W.draw(s1.p); };
    document.fonts.load('700 100px Rajdhani').then(redraw);
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: st, start: 'top top', end: () => `+=${innerHeight * 1.9}`, pin: true, scrub: 0.35, invalidateOnRefresh: true, onRefresh: redraw } })
      .to({}, { duration: 0.1 }, 0)
      .fromTo(art, { x: 0 }, { x: () => -(art.offsetWidth - innerWidth), duration: 0.65, ease: 'power1.inOut' }, 0.12)
      .fromTo(art, { '--in': '47%' }, { '--in': '114%', duration: 0.45 }, 0.15)
      .fromTo(art, { '--out': '-20%' }, { '--out': '54%', duration: 0.45 }, 0.36)
      .fromTo(s1, { p: 0 }, { p: 1, duration: 0.6, onUpdate: () => W.draw(s1.p) }, 0.15)
      .to('.papel__a > *', { autoAlpha: 0, y: -30, duration: 0.12 }, 0.16)
      .fromTo('.papel__b > *', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.14 }, 0.66)
      .to({}, { duration: 0.14 }, 0.86);

    /* chapter 2 */
    const ests = $$('.est', root);
    if (wide) {
      const track = $('.track', root), T = wire(track), dist = () => track.offsetWidth - innerWidth;
      const lit = () => { const x = -gsap.getProperty(track, 'x'), X = x + innerWidth * (0.42 + 0.44 * x / dist()); T.set(X); ests.forEach((e) => e.classList.toggle('is-on', X >= e.offsetLeft - 10)); };
      const tw = gsap.fromTo(track, { x: 0 }, { x: () => -dist(), ease: 'none', onUpdate: lit, scrollTrigger: { trigger: '.vida__stage', start: 'top top', end: () => `+=${dist() * 0.92}`, pin: true, scrub: 0.4, invalidateOnRefresh: true, onRefresh: () => { T.build(); lit(); } } });
      track.addEventListener('focusin', (e) => {                    // keyboard: bring the focused link into view
        track.parentElement.scrollLeft = 0; const r = e.target.getBoundingClientRect();
        if (r.left < 0 || r.right > innerWidth) window.scrollTo(0, tw.scrollTrigger.end - 2);
      });
    } else {
      gsap.fromTo('.track', { '--l': 0 }, { '--l': 1, ease: 'none', scrollTrigger: { trigger: '.track', start: 'top 60%', end: 'bottom 70%', scrub: true } });
      const on = (e) => (s) => { if (s.progress > 0) e.classList.add('is-on'); };
      ests.forEach((e) => ScrollTrigger.create({ trigger: e, start: 'top 68%', onEnter: () => e.classList.add('is-on'), onRefresh: on(e) }));
    }

    /* chapter 3 */
    const rot = { r: 0 };
    gsap.to(rot, { r: 2.2, ease: 'none', onUpdate: () => G.draw(rot.r), scrollTrigger: { trigger: '.cifras', start: 'top bottom', end: 'bottom top', scrub: true, onRefresh: () => { G.size(); G.draw(rot.r); } } });
    $$('[data-an="true"]', root).forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => countUp(el) }));

    /* chapters 4–7 */
    $$('.rv', root).forEach((el) => gsap.from(el, { y: 46, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    gsap.fromTo('.fab__art', { clipPath: 'inset(12% 9% 12% 9% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.fab', start: 'top 85%', end: 'top 10%', scrub: true } });
    gsap.fromTo('.fab__art img', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.fab', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    return () => { vida.classList.remove('is-track'); };
  });

  let t;
  const settle = () => { ScrollTrigger.refresh(); measure(); jump(); };
  const later = () => { clearTimeout(t); t = setTimeout(settle, 90); };
  ScrollTrigger.addEventListener('refresh', measure);
  document.fonts.ready.then(() => { if (mm) later(); });
  if (document.readyState !== 'complete') window.addEventListener('load', later, { once: true });
  let hh = document.documentElement.style.getPropertyValue('--proposal-chrome-h');      // the review bar arrives late
  const mo = new MutationObserver(() => { const n = document.documentElement.style.getPropertyValue('--proposal-chrome-h'); if (n !== hh) { hh = n; later(); } });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  watchers = [() => mo.disconnect(), () => clearTimeout(t), () => window.removeEventListener('load', later), () => ScrollTrigger.removeEventListener('refresh', measure)];
  ScrollTrigger.refresh(); measure();
}

export function stopStory() {
  watchers.forEach((f) => f()); watchers = []; pending = null; marks = [];
  if (mm) { mm.revert(); mm = null; }
  ScrollTrigger.getAll().forEach((t) => t.kill());
}
