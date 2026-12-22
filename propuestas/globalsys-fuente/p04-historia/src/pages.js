import { C, icon, img, cf, cta, demoTag, prod, mod } from './util.js';
import { VIEWS } from './frags.js';

const otros = (id) => `<nav class="sig" aria-label="Otros productos">${C.productos.filter((p) => !p.secundario && p.id !== id).map((p) => `<a href="#/productos/${p.id}"><small>${p.etiqueta}</small><b>${p.nombre}</b>${icon('right', 24)}</a>`).join('')}</nav>`;

export function productos() {
  const ps = C.productos.filter((p) => !p.secundario), k = C.comparativa;
  const val = (f, id) => f.textos ? f.textos[id] : `<span class="v v--${f[id]}">${f[id] === 'si' ? icon('check', 16) : ''}${k.valores[f[id]]}</span>`;
  return `<section class="pg wrap"><h1>Productos</h1><p class="lead">${C.empresa.resumen}</p>
    <ul class="plist">${ps.map((p) => `<li><a href="#/productos/${p.id}"><h2>${cf(p.confirm[0], p.nombre)}</h2><span><b>${p.titular}</b><small>${p.etiqueta}</small></span>${icon('right', 28)}</a></li>`).join('')}</ul>
    <h2 class="mt">${k.titulo}</h2>
    <div class="tw" tabindex="0" role="region" aria-label="${k.titulo}"><table><thead><tr><th scope="col"><span class="sr">Función</span></th>${k.columnas.map((c) => `<th scope="col">${prod(c).nombre}</th>`).join('')}</tr></thead>
    <tbody>${k.filas.map((f) => `<tr><th scope="row">${f.nombre}</th>${k.columnas.map((c) => `<td data-l="${prod(c).nombre}">${val(f, c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="fine">${k.nota}</p></section>`;
}

export function producto(id) {
  const p = prod(id);
  if (!p || p.secundario) return null;
  const run = p.id === 'runner', light = p.imagen.startsWith('prod-');
  return `<section class="pg wrap"><a class="lnk lnk--back" href="#/productos">${icon('left', 18)} Productos</a>
    <div class="phead"><div><h1>${cf(p.confirm[0], p.nombre)}</h1><p class="phead__k">${p.etiqueta}</p><p class="lead">${p.titular}</p><p>${p.descripcion}</p>
      <div class="acts">${cta()}${run ? `<a class="lnk" href="#/demo">Ver la demo ${icon('right', 18)}</a>` : ''}</div></div>
      <div class="tile${light ? '' : ' tile--dark'}">${img(p.imagen, { sizes: '(max-width: 960px) 92vw, 560px', eager: true })}</div></div>
    <ul class="bens">${p.beneficios.map((b) => `<li>${icon('check', 20)}${b}</li>`).join('')}</ul>
    <h2 class="mt">Qué hace por usted</h2>
    <div class="mods">${p.modulos.map(mod).map((m, i) => `<details name="m"${i === 0 ? ' open' : ''}><summary>${icon(m.icono, 24)}<span><b>${m.nombre}</b><small>${m.corto}</small></span>${icon('plus', 20)}</summary><div>${cf(m.confirm, m.texto, 'p')}<ul>${m.puntos.map((x) => `<li>${x}</li>`).join('')}</ul></div></details>`).join('')}</div>
    ${run ? `<h2 class="mt">Un día de trabajo, antes y después</h2><ul class="cambio cambio--w">${C.sin_con.map((s) => `<li><b>${s.tema}</b><span class="sin"><span class="sr">Hoy: </span>${s.sin}</span><span class="con">${icon('right', 18)}<span class="sr">Con GlobalSys: </span>${s.con}</span></li>`).join('')}</ul>
    <h2 class="mt">Preguntas frecuentes</h2><div class="mods mods--faq">${C.faqs.filter((f) => ['instalar', 'excel', 'permisos', 'sucursales', 'soporte', 'datos'].includes(f.id)).map((f) => `<details name="q"><summary><span><b>${f.p}</b></span>${icon('plus', 20)}</summary><div>${cf(f.confirm, f.r, 'p')}</div></details>`).join('')}</div>` : ''}
    ${otros(p.id)}</section>`;
}

export function nosotros() {
  const e = C.empresa;
  return `<section class="pg wrap"><h1>Nosotros</h1><p class="lead">${e.resumen}</p>
    <div class="dos"><div><p>${e.origen}</p><p>${cf(e.fundacion.confirm, `${e.fundacion.texto}.`)} ${cf(e.equipo.confirm, `${e.equipo.texto}.`)}</p></div>
      <div><h2 class="h3">Misión</h2><p>${e.mision}</p><h2 class="h3">Visión</h2><p>${e.vision}</p></div></div>
    <ul class="valores" aria-label="Valores">${e.valores.map((v) => `<li>${v}</li>`).join('')}</ul></section>
  <section class="band"><div class="fab__art fab__art--s">${img('scene-fabrica', { sizes: '100vw' })}</div><div class="wrap"><div class="fab__t"><h2>Fábrica de software</h2><p>${C.sitio.tambien.texto}</p></div></div></section>
  <section class="pg pg--in wrap"><ul class="serv">${C.servicios.map((s) => `<li>${icon(s.icono, 26)}<h3>${cf(s.confirm, s.nombre)}</h3><p>${s.texto}</p></li>`).join('')}</ul>
    <h2 class="mt">${C.clientes.titulo}</h2>${cf('clientes', C.clientes.items.map((x) => `<span>${x.nombre}</span>`).join(' '), 'p', 'clientes__n')}
    <p class="fine">${C.clientes.nota}</p>
    <div class="testi">${C.testimonios.items.map((t, i) => `<figure><em>${C.sitio.etiquetas.ilustrativo}</em>${i ? `<blockquote>${t.texto}</blockquote>` : cf('testimonios', t.texto, 'blockquote')}<figcaption>${t.autor}<small>${t.cargo}</small></figcaption></figure>`).join('')}</div>
    <div class="acts acts--end">${cta()}</div></section>`;
}

const STEP_VIEW = ['renovaciones', 'ficha', 'mensaje', 'resumen'];
const STEP_MENU = ['renovaciones', 'polizas', 'renovaciones', 'resumen'];
export function demo() {
  const d = C.demo, g = d.guion;
  return `<section class="pg wrap demo"><header class="demo__h"><div><h1>${g.titulo}</h1></div>${demoTag()}</header>
    <div class="demo__g"><div class="guion"><ol>${g.pasos.map((s, i) => `<li><a href="#/demo/${i + 1}" data-s="${i}"><i>${i + 1}</i><span><b>${s.titulo}</b><small>${s.texto}</small></span></a></li>`).join('')}</ol>
      <div class="guion__n"><button type="button" class="btn btn--line" data-prev>${icon('left', 18)}<span class="sr">Paso anterior</span></button><button type="button" class="btn btn--sky" data-next>Siguiente ${icon('right', 18)}</button></div>
      <div class="guion__f" hidden><p>${g.final}</p>${cta()}</div></div>
    <div class="app"><div class="app__bar"><b>${d.producto}</b><span>${d.usuario.nombre} · ${d.usuario.rol}</span><span>${d.fecha_label}</span></div>
      <div class="app__menu" role="group" aria-label="Menú de la demo">${d.menu.map((m) => `<button type="button" data-v="${m.id}">${icon(m.icono, 18)}<span>${m.nombre}</span></button>`).join('')}</div>
      <div class="app__view" aria-live="polite"></div></div></div>
    <p class="fine">${d.aviso}</p></section>`;
}
export function mountDemo(root, step, go, toast) {
  const view = root.querySelector('.app__view'), menu = [...root.querySelectorAll('[data-v]')], next = root.querySelector('[data-next]'), prev = root.querySelector('[data-prev]');
  const show = (html, m) => {
    view.innerHTML = html; view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
    menu.forEach((b) => { b.toggleAttribute('aria-current', b.dataset.v === m); if (b.dataset.v === m) { const p = b.parentElement; p.scrollLeft = b.offsetLeft - 16; } });
  };
  root.querySelectorAll('[data-s]').forEach((a, i) => { if (i === step) a.setAttribute('aria-current', 'step'); a.classList.toggle('past', i < step); });
  const v = STEP_VIEW[step];
  show(VIEWS[v](v === 'renovaciones' || (v === 'resumen' && step === 3)), STEP_MENU[step]);
  prev.disabled = step === 0; next.hidden = step === 3; root.querySelector('.guion__f').hidden = step !== 3;
  next.onclick = () => go(`#/demo/${step + 2}`); prev.onclick = () => go(`#/demo/${step}`);
  menu.forEach((b) => { b.onclick = () => show(VIEWS[b.dataset.v](false), b.dataset.v); });
  view.onclick = (e) => { if (e.target.closest('[data-send]')) { toast('Demo: no se ha enviado nada'); go('#/demo/4'); } };
}
