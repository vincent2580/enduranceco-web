import { C, icon, img, cf, cta, demoTag, prod, mod } from './util.js';
import * as F from './frags.js';

export const CHAPTERS = [
  ['inicio', 'Inicio'], ['papel', 'El papel'], ['poliza', 'La vida de una póliza', 'Una póliza'], ['cifras', 'Los números'],
  ['perfiles', 'Para quién'], ['productos', 'Los productos'], ['fabrica', 'Desarrollo a medida', 'A medida'], ['contacto', 'Contacto'],
];
const cap = (n) => `<p class="cap">Capítulo ${n}</p>`;
const h = (id) => C.historia.find((x) => x.id === id);

const inicio = () => `<section class="ch hero" id="inicio" data-ch="inicio">
  <div class="hero__art"><picture><source media="(max-width: 820px)" srcset="/propuestas/globalsys/shared/img/hero-portrait-640.webp 640w, /propuestas/globalsys/shared/img/hero-portrait-1024.webp 1024w" sizes="120vw">${img('hero-landscape', { sizes: '115vw', eager: true })}</picture></div>
  <div class="hero__txt">
    <h1 class="lock"><span><b>Software para</b></span> <span><b>corredurías y agencias</b></span> <span><b>de seguros</b></span></h1>
    <p class="hero__p">${C.sitio.heroes[3].texto}</p>
    <div class="acts">${cta()}<a class="lnk" href="#/demo">${C.sitio.cta.secundario} ${icon('right', 18)}</a></div>
  </div>
  <a class="hero__cue" href="#/capitulo/papel">${icon('down', 18)} ${C.sitio.heroes[3].titulo}</a>
</section>`;

const papel = () => {
  const d = C.sin_con.find((x) => x.id === 'documentos');
  return `<section class="ch papel" id="papel" data-ch="papel"><div class="stage papel__stage">
    <div class="papel__art">${img('scene-papel-datos', { sizes: '150vw' })}</div>
    <canvas class="papel__cv" aria-hidden="true"></canvas>
    <div class="papel__a"><div class="word word--a" aria-hidden="true"></div>${cap(1)}<h2>${h('papel').titulo}</h2><p>${h('papel').texto}</p></div>
    <div class="papel__b"><div class="word word--b" aria-hidden="true"></div><h3>${d.con}.</h3><p>${h('captura').texto}</p></div>
  </div></section>`;
};

const EST = [
  ['captura', F.fCaptura, 'Captura'], ['gestion', F.fGestion, 'Gestión'], ['renovacion', F.fRenovacion, 'Renovación'],
  ['cobro', F.fCobro, 'Cobro'], ['siniestro', F.fSiniestro, 'Siniestro'], ['reporte', F.fReporte, 'Reporte'],
];
const poliza = () => `<section class="ch vida" id="poliza" data-ch="poliza"><div class="stage vida__stage">
  <div class="track">
    <svg class="wire" aria-hidden="true"><path class="wire__bg"/><path class="wire__glow"/><path class="wire__on"/><circle class="wire__tip" r="7"/></svg>
    <div class="vida__intro">${cap(2)}<h2>La vida de una póliza</h2><p>Seis momentos, un solo sistema.</p>${demoTag()}</div>
    ${EST.map(([id, f, name]) => {
      const t = id === 'cobro' ? { titulo: mod('cobros').corto, texto: mod('cobros').texto } : h(id);
      return `<article class="est"><p class="est__k">${name}</p><div class="est__card">${f()}</div><div class="est__txt"><h3>${t.titulo}</h3><p>${t.texto}</p></div></article>`;
    }).join('')}
    <div class="vida__out"><h3>Pruébelo usted</h3><p>${C.demo.guion.titulo}.</p><a class="btn btn--line" href="#/demo">Abrir la demo ${icon('right', 18)}</a></div>
  </div></div></section>`;

const cifras = () => {
  const c = (id) => C.empresa.cifras.find((x) => x.id === id);
  const rows = [
    { v: 15, pre: '', suf: 'días', t: 'Aviso antes de cada vencimiento, por correo o mensaje de texto', an: true },
    { v: c('corretajes').valor, pre: c('corretajes').prefijo, suf: '', t: c('corretajes').etiqueta, an: true, cf: c('corretajes').confirm },
    { v: c('paises').valor, pre: '', suf: '', t: `${c('paises').etiqueta}: ${C.empresa.paises.map((p) => p.nombre).join(', ')}`, an: true, cf: c('paises').confirm },
    { v: c('anio').valor, pre: '', suf: '', t: c('anio').etiqueta, an: false, cf: c('anio').confirm },
  ];
  return `<section class="ch cifras" id="cifras" data-ch="cifras"><canvas class="globo" aria-hidden="true"></canvas><div class="wrap">
    ${cap(3)}<h2>Los números</h2>
    <ul class="nums">${rows.map((r) => `<li><span class="nums__v"><span>${r.pre}</span><span data-n="${r.v}" data-an="${r.an}">${r.v}</span>${r.suf ? `<small>${r.suf}</small>` : ''}</span>${r.cf
      ? cf(r.cf, `${r.t} <em>${C.sitio.etiquetas.por_confirmar}</em>`, 'span', 'nums__t') : `<span class="nums__t">${r.t}</span>`}</li>`).join('')}</ul>
    <div class="clientes rv"><h3>${C.clientes.titulo}</h3>
      ${cf('clientes', C.clientes.items.filter((x) => x.destacar).map((x) => `<span>${x.nombre}</span>`).join(' '), 'p', 'clientes__n')}
      <p class="fine">${C.clientes.nota} <a href="#/nosotros">Ver todas</a></p></div>
  </div></section>`;
};

const perfiles = () => `<section class="ch perfiles" id="perfiles" data-ch="perfiles"><div class="wrap">${cap(4)}<h2>¿Cómo trabaja su correduría?</h2></div>
  <div class="panels">${C.perfiles.map((p, i) => `<article class="panel${i === 0 ? ' is-on' : ''}" data-p="${p.id}">
    <div class="panel__img">${img(p.imagen, { sizes: '(max-width: 960px) 100vw, 45vw' })}</div>
    <h3><button type="button" class="panel__b" aria-expanded="${i === 0}" aria-controls="pp-${p.id}"><small>${p.corto}</small>${p.nombre}</button></h3>
    <div class="panel__c" id="pp-${p.id}"><div class="panel__in"><p class="panel__t">${p.titular}</p>
      <ul class="cambio">${p.dolores.map((d, k) => {
        const r = p.resultados[k], id = p.id === 'red' ? (k === 1 ? 'comisiones-productor' : k === 2 ? 'red-consolidada' : 0) : 0;
        return `<li><span class="sin"><span class="sr">Hoy: </span>${d}</span><span class="con">${icon('right', 18)}<span class="sr">Con GlobalSys: </span>${id ? cf(id, r) : r}</span></li>`;
      }).join('')}</ul>
      <a class="lnk" href="#/productos/${p.producto}">${p.cta} ${icon('right', 18)}</a></div></div>
  </article>`).join('')}</div></section>`;

const productos = () => {
  const r = prod('runner'), o = ['insurisk', 'miweb'].map(prod);
  return `<section class="ch prods" id="productos" data-ch="productos"><div class="wrap">
    <div class="runner"><div class="runner__t">${cap(5)}<h2>${cf('marca-registrada', r.nombre)}</h2><p class="lead">${r.titular}</p><p>${r.descripcion}</p>
      <a class="btn btn--line" href="#/productos/runner">Conocer Runner ${icon('right', 18)}</a></div>
      <div class="tile rv">${img('prod-cartera', { sizes: '(max-width: 960px) 92vw, 560px' })}</div></div>
    <div class="otros">${o.map((p) => `<a class="otro rv" href="#/productos/${p.id}"><small>${p.etiqueta}</small><h3>${cf(p.confirm[0], p.nombre)}</h3><p>${p.titular}</p>${icon('right', 24)}</a>`).join('')}</div>
    <a class="lnk" href="#/productos">Comparar los tres productos ${icon('right', 18)}</a>
  </div></section>`;
};

const fabrica = () => `<section class="ch fab" id="fabrica" data-ch="fabrica"><div class="fab__art">${img('scene-fabrica', { sizes: '110vw' })}</div>
  <div class="wrap"><div class="fab__t">${cap(6)}<h2>Desarrollo a medida</h2><p>${C.sitio.tambien.texto}</p>
  <ul class="fab__l">${['medida', 'integracion', 'automatizacion'].map((id) => { const s = C.servicios.find((x) => x.id === id); return `<li>${icon(s.icono, 22)}<span><b>${s.nombre}</b>${s.corto}</span></li>`; }).join('')}</ul>
  <a class="lnk" href="#/nosotros">Conocer la fábrica de software ${icon('right', 18)}</a></div></div></section>`;

export const formHTML = () => {
  const f = C.contacto.formulario;
  const field = (c) => {
    const req = c.requerido ? 'required aria-required="true"' : '', id = `f-${c.id}`;
    const ctl = c.tipo === 'select' ? `<select id="${id}" name="${c.id}" ${req}><option value="">Elija una opción</option>${C.perfiles.map((p) => `<option value="${p.id}">${p.nombre}</option>`).join('')}</select>`
      : c.tipo === 'textarea' ? `<textarea id="${id}" name="${c.id}" rows="3" ${req}></textarea>`
      : `<input id="${id}" name="${c.id}" type="${c.tipo}" autocomplete="${c.autocomplete}" ${req}>`;
    return `<div class="fld fld--${c.id}"><label for="${id}">${c.etiqueta}${c.requerido ? '' : ' <small>(opcional)</small>'}</label>${ctl}<p class="err" id="${id}-e" hidden></p></div>`;
  };
  return `<form class="form" novalidate>${f.campos.map(field).join('')}
    <div class="form__end"><button class="btn btn--main" data-cta type="submit">${'Solicitar una demo'}</button><p class="fine">Demo: este formulario no envía ni guarda datos.</p></div></form>`;
};
const contacto = () => {
  const k = C.contacto, f = k.formulario;
  return `<section class="ch contacto" id="contacto" data-ch="contacto"><div class="wrap contacto__g">
    <div>${cap(7)}<h2>${f.titulo}</h2><p class="lead">${f.texto}</p>
      <ul class="canales"><li>${icon('mail', 20)}<a href="mailto:${k.correo}">${k.correo}</a></li>
      ${k.oficinas.map((o) => `<li>${icon('phone', 20)}<span><b>${o.pais}</b>${cf(o.confirm, `<a href="${o.tel_href}">${o.telefono}</a>`)}<small>${o.direccion}</small></span></li>`).join('')}
      <li>${icon('clock', 20)}${cf('horario', k.horario.texto)}</li></ul></div>
    <div class="form__box">${formHTML()}</div></div></section>`;
};

export const story = () => [inicio, papel, poliza, cifras, perfiles, productos, fabrica, contacto].map((f) => f()).join('');
