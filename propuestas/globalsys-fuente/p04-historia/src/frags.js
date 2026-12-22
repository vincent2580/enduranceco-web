// Small product-UI fragments. Used by the story (chapter 2) and by the guided demo.
import { C, icon, chip } from './util.js';

const pol = () => C.demo.polizas[0];
const row = (k, v) => `<div class="kv"><dt>${k}</dt><dd>${v}</dd></div>`;

export const fCaptura = () => {
  const p = pol(), d = C.demo.documentos[0];
  return `<div class="ui">
    <p class="ui__h">${icon('folder-open', 18)} Expediente digital</p>
    <div class="file">${icon('file-text', 26)}<span><b>${d.nombre}</b><small>${d.tipo} · ${d.fecha_label}</small></span><i class="scan" aria-hidden="true"></i></div>
    <dl>${row('Cliente', p.cliente)}${row('Póliza', p.numero)}${row('Aseguradora', p.aseguradora_label)}</dl></div>`;
};
export const fGestion = () => {
  const p = pol();
  return `<div class="ui">
    <p class="ui__h">${icon('layers', 18)} Póliza ${p.numero}</p>
    <div class="duo"><div><small>Prima</small><b>${p.prima_label}</b></div><div><small>Comisión ${p.comision_pct} %</small><b>${p.comision_label}</b></div></div>
    <dl>${row('Responsable', p.ejecutivo)}${row('Vence', p.vence_label)}${row('Estado', chip(p.estado_label, p.estado_var))}</dl></div>`;
};
export const fRenovacion = () => {
  const p = pol(), m = C.demo.guion.pasos.find((s) => s.mensaje);
  return `<div class="ui">
    <p class="ui__h">${icon('calendar-clock', 18)} Renovaciones ${chip(p.dias_label, p.estado_var)}</p>
    <p class="msg">${m.mensaje}</p></div>`;
};
export const fCobro = () => {
  const cs = C.demo.cobros, max = Math.max(...cs.map((c) => c.monto));
  return `<div class="ui">
    <p class="ui__h">${icon('wallet', 18)} Cobranzas</p>
    <ul class="hbars">${cs.map((c) => `<li><span>${c.nombre}</span><b>${c.monto_label}</b><i style="--w:${(c.monto / max * 100).toFixed(1)}%;--c:var(${c.color_var})"></i></li>`).join('')}</ul></div>`;
};
const steps = (s) => `<ol class="steps5" style="--n:${s.etapa}">${C.demo.etapas_siniestro.map((e, i) =>
  `<li class="${i + 1 < s.etapa ? 'done' : i + 1 === s.etapa ? 'now' : ''}"><i>${i + 1 < s.etapa ? icon('check', 13) : ''}</i><span>${e}</span></li>`).join('')}</ol>`;
export const fSiniestro = () => {
  const s = C.demo.siniestros[0];
  return `<div class="ui">
    <p class="ui__h">${icon('shield-alert', 18)} ${s.numero} ${chip(s.estado_label, s.estado_var)}</p>
    <p class="ui__sub"><b>${s.tipo}</b> · ${s.cliente}</p>${steps(s)}</div>`;
};
export const fReporte = () => {
  const ms = C.demo.por_mes, max = Math.max(...ms.map((m) => m.primas));
  return `<div class="ui">
    <p class="ui__h">${icon('bar-chart-3', 18)} Primas por mes</p>
    <ul class="vbars">${ms.map((m) => `<li class="${m.parcial ? 'part' : ''}"><b>${m.primas_label.replace('USD ', '')}</b><i style="--h:${(m.primas / max * 100).toFixed(1)}%"></i><span>${m.mes.slice(0, 3)}</span></li>`).join('')}</ul>
    <p class="ui__note">En USD. Enero: mes en curso.</p></div>`;
};

/* ---- demo views ---- */
const head = (t, extra = '') => `<div class="v__h"><h3>${t}</h3>${extra}</div>`;
const polRow = (p, hot) => `<li class="r ${hot ? 'r--hot' : ''}"><span><b>${p.cliente}</b><small>${p.numero} · ${p.ramo_label}</small></span><span class="r__m">${p.aseguradora_label}</span><span class="r__n">${p.prima_label}</span>${chip(p.estado === 'vigente' ? p.estado_label : p.dias_label, p.estado_var)}</li>`;
export const VIEWS = {
  renovaciones: (hot) => head('Renovaciones', `<span>Vencen en 30 días</span>`) +
    `<ul class="rows">${C.demo.polizas.filter((p) => p.estado === 'por-vencer').map((p, i) => polRow(p, hot && i === 0)).join('')}</ul>`,
  polizas: () => head('Pólizas', `<span>${C.demo.tabla_nota}</span>`) +
    `<ul class="rows">${C.demo.polizas.map((p) => polRow(p)).join('')}</ul>`,
  ficha: () => {
    const p = pol(), d = C.demo.documentos[0], t = C.demo.tareas[0];
    return head(p.cliente, chip(p.dias_label, p.estado_var)) + `<div class="ficha">
      <dl>${row('Póliza', p.numero)}${row('Ramo', p.ramo_label)}${row('Aseguradora', p.aseguradora_label)}${row('Vence', p.vence_label)}${row('Prima', p.prima_label)}${row('Comisión', `${p.comision_label} (${p.comision_pct} %)`)}${row('Responsable', p.ejecutivo)}</dl>
      <div><h4>Documentos</h4><div class="file">${icon('file-text', 26)}<span><b>${d.nombre}</b><small>${d.tipo} · ${d.fecha_label}</small></span></div>
      <h4>Tarea</h4><div class="file">${icon('list-checks', 26)}<span><b>${t.texto}</b><small>${t.responsable} · ${t.cuando}</small></span></div></div></div>`;
  },
  mensaje: () => {
    const p = pol(), m = C.demo.guion.pasos.find((s) => s.mensaje);
    return head('Aviso de renovación', `<span>${p.numero}</span>`) + `<div class="compose">
      <p class="compose__to"><small>Para</small> <b>${p.cliente}</b></p><p class="msg">${m.mensaje}</p>
      <button class="btn btn--sky" type="button" data-send>${icon('send', 18)} Enviar aviso</button>
      <p class="ui__note">Demo: el aviso no se envía.</p></div>`;
  },
  resumen: (log) => {
    const p = pol();
    return head(C.demo.titulo) + (log ? `<div class="log">${icon('check', 20)}<span><b>Aviso de renovación a ${p.cliente}</b><small>Registrado el ${C.demo.fecha_label} por ${p.ejecutivo}</small></span></div>` : '') +
      `<ul class="kpis">${C.demo.kpis.map((k) => `<li><small>${k.etiqueta}</small><b${k.color_var ? ` style="color:var(${k.color_var}-text)"` : ''}>${k.valor_label}</b>${k.nota ? `<small>${k.nota}</small>` : ''}</li>`).join('')}</ul>
      <div class="v__card">${fReporte()}</div>`;
  },
  cobros: () => head('Cobranzas') + `<div class="v__card">${fCobro()}</div>`,
  siniestros: () => head('Siniestros') + `<ul class="sins">${C.demo.siniestros.map((s) =>
    `<li><p><b>${s.tipo}</b> ${chip(s.estado_label, s.estado_var)}<small>${s.numero} · ${s.cliente} · ${s.ejecutivo}</small></p>${steps(s)}<small>${s.siguiente}</small></li>`).join('')}</ul>`,
  documentos: () => head('Documentos') + `<div class="files">${C.demo.documentos.map((d) =>
    `<div class="file">${icon('file-text', 26)}<span><b>${d.nombre}</b><small>${d.tipo} · ${d.cliente} · ${d.fecha_label}</small></span></div>`).join('')}</div>`,
};
