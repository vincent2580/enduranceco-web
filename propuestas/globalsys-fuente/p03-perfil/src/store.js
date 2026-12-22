import { reactive, computed, watch } from 'vue'

export const C = window.GS_CONTENT
export const by = (list, id) => list.find((x) => x.id === id)
export const mod = (id) => by(C.modulos, id)
export const img = (name) => C.imagenes[name]

// Route slugs of this proposal → profile ids in the content snapshot.
export const SLUGS = { corredor: 'independiente', agencia: 'agencia', red: 'red' }
export const slugOf = (id) => Object.keys(SLUGS).find((k) => SLUGS[k] === id)
export const rutaPerfil = (id) => `/perfil/${slugOf(id)}`

const KEY = 'gs-p03-perfil'
const VACIO = { perfil: null, tamano: null, aseguradoras: null, hoy: null, necesidad: null }
let guardado = {}
try { guardado = JSON.parse(sessionStorage.getItem(KEY) || '{}') } catch { /* storage blocked: start empty */ }
export const estado = reactive({ ...VACIO, ...guardado })
watch(estado, (v) => { try { sessionStorage.setItem(KEY, JSON.stringify(v)) } catch { /* ignore */ } })

export const perfil = computed(() => (estado.perfil ? by(C.perfiles, estado.perfil) : null))
export const quitarPerfil = () => Object.assign(estado, VACIO)
export const reiniciarAsistente = () => Object.assign(estado, { tamano: null, aseguradoras: null, hoy: null, necesidad: null })

// Attributes for the shared "Por confirmar" layer: v-bind="cf('clientes')". Use once per screen and claim.
export const cf = (id) => {
  const c = id && by(C.confirm, id)
  return c ? { 'data-confirm': c.motivo, 'data-confirm-group': c.grupo, 'data-confirm-label': c.etiqueta } : {}
}

export const DEMO_CTA = 'Solicitar una demo'

/* ---------- 3-question assistant (scripted; no scoring service) ---------- */
const q3 = by(C.asistente.preguntas, 'hoy').opciones
export const PREGUNTAS = [
  {
    id: 'tamano', corta: 'Tamaño de su cartera', imagen: 'prod-cartera',
    pregunta: '¿Qué tamaño tiene su cartera?', ayuda: 'Un número aproximado es suficiente.',
    opciones: [
      { id: 's', nombre: 'Hasta 200 pólizas', icono: 'file-text' },
      { id: 'm', nombre: 'De 201 a 1.000 pólizas', icono: 'files' },
      { id: 'l', nombre: 'Más de 1.000 pólizas', icono: 'layers' },
    ],
  },
  {
    id: 'aseguradoras', corta: 'Aseguradoras', imagen: 'prod-siniestros',
    pregunta: '¿Con cuántas aseguradoras trabaja?', ayuda: 'Cuente solo las que usa con frecuencia.',
    opciones: [
      { id: 'pocas', nombre: 'De 1 a 3', icono: 'shield-check' },
      { id: 'varias', nombre: 'De 4 a 8', icono: 'network' },
      { id: 'muchas', nombre: 'Más de 8', icono: 'globe' },
    ],
  },
  {
    id: 'hoy', corta: 'Papel o Excel', imagen: 'prod-documental',
    pregunta: '¿Todavía usa papel o Excel?', ayuda: 'Así sabemos por dónde conviene empezar.',
    opciones: [
      { id: 'excel', nombre: 'Sí: Excel, papel y correo', ayuda: by(q3, 'excel').ayuda, icono: 'file-spreadsheet' },
      { id: 'otro', nombre: 'No, uso otro sistema', ayuda: by(q3, 'otro').ayuda, icono: 'monitor' },
      { id: 'propio', nombre: 'No, tengo un sistema propio', ayuda: 'Quiero conservarlo y conectarlo', icono: 'plug' },
    ],
  },
]
export const respuesta = (qid, val) => by(by(PREGUNTAS, qid).opciones, val)

const EJEMPLO = { tamano: 'm', aseguradoras: 'varias', hoy: 'excel' }
export const completo = computed(() => PREGUNTAS.every((q) => estado[q.id]))

export const recomendacion = computed(() => {
  const r = completo.value ? { tamano: estado.tamano, aseguradoras: estado.aseguradoras, hoy: estado.hoy } : EJEMPLO
  const pid = estado.perfil || { s: 'independiente', m: 'agencia', l: 'agencia' }[r.tamano]
  const p = by(C.perfiles, pid)
  const planId = pid === 'independiente' && r.tamano !== 's' ? 'equipo' : p.plan
  const nec = estado.necesidad
  const base = C.asistente.resultados[`${pid}|${nec || 'renovaciones'}|${r.hoy}`]
  const corte = base.texto.indexOf('Para empezar')
  const mods = [...(nec ? base.modulos : p.modulos)]
  if (r.aseguradoras !== 'pocas' && !mods.includes('multi-aseguradora')) mods.splice(2, 0, 'multi-aseguradora')
  if (r.hoy === 'excel' && !mods.includes('documentos')) mods.splice(3, 0, 'documentos')
  return {
    r, perfil: p, titulo: base.titulo,
    plan: by(C.planes.items, planId),
    servicio: by(C.servicios, base.servicio),
    texto: nec ? base.texto : `${p.texto} ${base.texto.slice(corte)}`,
    modulos: mods.slice(0, 5).map(mod),
    ejemplo: !completo.value,
    inferido: !estado.perfil,
  }
})

export const resumenRespuestas = computed(() => {
  const out = []
  if (perfil.value) out.push({ k: 'Perfil', v: perfil.value.nombre })
  for (const q of PREGUNTAS) if (estado[q.id]) out.push({ k: q.corta, v: respuesta(q.id, estado[q.id]).nombre })
  if (estado.necesidad) out.push({ k: 'Quiere mejorar primero', v: by(by(C.asistente.preguntas, 'necesidad').opciones, estado.necesidad).nombre })
  return out
})
