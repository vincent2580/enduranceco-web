// Comprueba los datos inventados: referencias, cantidades mínimas y fechas, con varios "ahora" (lunes, viernes, sábado, madrugada).
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const dir = mkdtempSync(join(tmpdir(), 'hub-data-'))
const out = join(dir, 'data.mjs')
await build({ entryPoints: ['src/data/index.ts'], bundle: true, format: 'esm', outfile: out, logLevel: 'error' })

const NOWS = ['2026-12-22T14:30:00', '2026-12-21T08:10:00', '2026-12-25T19:40:00', '2026-12-26T11:00:00', '2027-01-04T00:20:00', '2027-01-13T09:05:00', '2027-03-31T17:00:00']
// El eslogan antiguo de Endurance no se usa en ningún texto.
const BANNED = /rumbo al cierre/i
let errors = 0, brands = 0
const bad = (m) => { errors++; console.log('  ERROR', m) }

for (const [i, now] of NOWS.entries()) {
  globalThis.__HUB_NOW__ = now
  const { DATASETS } = await import(`${pathToFileURL(out).href}?n=${i}`)
  brands = Object.keys(DATASETS).length
  const nowMs = new Date(now).getTime()
  for (const d of Object.values(DATASETS)) {
    const at = `[${now} ${d.skin}]`
    const ids = (rows, name) => { const s = new Set(rows.map((r) => r.id)); if (s.size !== rows.length) bad(`${at} ids repetidos en ${name}`); return s }
    const P = ids(d.people, 'people'), J = ids(d.projects, 'projects'), O = ids(d.orgs, 'orgs'), T = ids(d.tasks, 'tasks'), C = ids(d.channels, 'channels')
    const D = ids(d.deals, 'deals'), K = ids(d.contracts, 'contracts')
    ids(d.messages, 'messages'); ids(d.contacts, 'contacts'); ids(d.touchpoints, 'touchpoints')
    const need = (set, v, w) => { if (v != null && !set.has(v)) bad(`${at} ${w}: no existe "${v}"`) }
    const pastOk = (iso, w) => { if (new Date(iso).getTime() > nowMs) bad(`${at} ${w}: fecha futura ${iso}`) }
    const range = (n, a, b, w) => { if (n < a || n > b) bad(`${at} ${w}: ${n}, se esperaba ${a}-${b}`) }

    range(d.people.filter((p) => !p.isAgent).length, 5, 7, 'personas'); range(d.projects.length, 8, 14, 'proyectos'); range(d.orgs.length, 12, 17, 'organizaciones')
    range(d.deals.length, 15, 24, 'negocios'); range(new Set(d.deals.map((x) => x.stage)).size, 6, 6, 'etapas'); range(d.contracts.length, 6, 11, 'contratos')
    range(d.channels.length, 7, 7, 'canales'); range(d.channels.filter((c) => c.private).length, 1, 1, 'canales privados'); range(d.tasks.length, 25, 40, 'tareas'); range(d.proposals.length, 8, 8, 'propuestas')
    range(d.help.length, 6, 15, 'ayudas'); range(d.decisions.length, 6, 6, 'decisiones'); range(d.activity.length, 30, 40, 'actividad')
    range(d.contracts.filter((c) => { const n = (new Date(c.end) - nowMs) / 864e5; return n > 0 && n <= 60 }).length, 2, 2, 'contratos que acaban en 60 días')
    range(d.orgs.filter((o) => nowMs - new Date(o.lastContact) > 30 * 864e5).length, 2, 4, 'sin contacto 30 días')
    if (new Set(d.projects.map((p) => p.status)).size < 3) bad(`${at} faltan estados de proyecto`)
    for (const c of d.channels) {
      range(d.messages.filter((m) => m.channelId === c.id).reduce((n, m) => n + 1 + m.replies.length, 0), 8, 20, `mensajes en ${c.id}`)
      c.memberIds.forEach((p) => need(P, p, `canal ${c.id}`)); need(J, c.projectId, `canal ${c.id}`)
      const list = d.messages.filter((m) => m.channelId === c.id)
      list.forEach((m, k) => { if (k && m.at < list[k - 1].at) bad(`${at} orden de mensajes ${m.id}`) })
    }
    for (const top of d.messages) for (const m of [top, ...top.replies]) {
      need(P, m.authorId, m.id); m.mentions.forEach((p) => need(P, p, m.id)); need(T, m.linkedTaskId, m.id); need(J, m.linkedProjectId, m.id); need(C, m.channelId, m.id); pastOk(m.at, m.id)
      const ch = d.channels.find((c) => c.id === m.channelId)
      for (const p of [m.authorId, ...m.mentions]) if (!ch.memberIds.includes(p)) bad(`${at} ${m.id}: ${p} no está en #${ch.name}`)
      if (m.threadOf && m.at < top.at) bad(`${at} respuesta antes que el mensaje ${m.id}`)
    }
    const goalIds = d.people.filter((p) => !p.isAgent)
    d.directorIds.forEach((p) => need(P, p, 'dirección'))

    // --- Fechas: un hecho, una fecha; nada en fin de semana ni festivo ---
    const FREE = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25']
    const local = (v) => { const x = v.length === 10 ? new Date(`${v}T12:00`) : new Date(v); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }
    const off = (v) => FREE.includes(local(v).slice(5)) || [0, 6].includes(new Date(`${local(v)}T12:00`).getDay())
    const today = local(now)
    const work = (v, w) => { if (off(v) && local(v) !== today) bad(`${at} ${w}: ${local(v)} no es laborable`) }
    d.touchpoints.forEach((t) => work(t.at, `contacto ${t.id}`))
    d.calendar.forEach((c) => work(c.start, `reunión ${c.title}`)); d.tasks.forEach((t) => t.due && work(t.due, `tarea ${t.id}`))
    d.deals.forEach((x) => { work(x.updatedAt, x.id); work(x.closeDate, x.id) })
    for (const j of d.projects) {
      work(j.nextMilestone.date, `hito de ${j.id}`)
      if (j.nextMilestone.date < today) bad(`${at} hito pasado en ${j.id}`)
      for (const h of [...j.startHere.history, ...j.startHere.decisions]) { work(h.date, `${j.id}: ${h.text}`); if (h.date > today) bad(`${at} ${j.id}: historia futura ${h.text}`) }
      // Si el hito es una reunión con el cliente de esta semana, las dos fechas son la misma.
      const words = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9ñ ]/g, '').split(' ').filter((x) => x.length > 5)
      for (const c of d.calendar.filter((c) => c.projectId === j.id && local(c.start) >= today)) {
        const both = words(j.nextMilestone.title).filter((x) => words(c.title).includes(x))
        if (both.length >= 2 && local(c.start) !== j.nextMilestone.date) bad(`${at} ${j.id}: "${j.nextMilestone.title}" ${j.nextMilestone.date}, en la agenda ${local(c.start)}`)
      }
    }
    // Una fuente "correo del…" o "reunión del…" de un cliente es un contacto de su historia, el mismo día.
    const cited = (orgId, s, w) => { if (['correo', 'reunion'].includes(s.kind) && s.on && !d.touchpoints.some((t) => t.orgId === orgId && t.kind === s.kind && local(t.at) === s.on)) bad(`${at} ${w}: "${s.label}" (${s.on}) no está en la historia de ${orgId}`) }
    d.orgs.forEach((o) => o.facts.forEach((f) => cited(o.id, f.source, `dato "${f.label}"`)))
    d.contacts.forEach((c) => cited(c.orgId, c.source, `contacto ${c.name}`)); d.deals.forEach((x) => cited(x.orgId, x.source, `negocio ${x.id}`))
    const orgOfTarget = (p) => p.target.type === 'org' ? p.target.id : p.target.type === 'deal' ? d.deals.find((x) => x.id === p.target.id)?.orgId : d.projects.find((x) => x.id === (p.target.type === 'project' ? p.target.id : d.tasks.find((t) => t.id === p.target.id)?.projectId))?.orgId
    for (const p of d.proposals) for (const e of p.evidence) { if (e.source.on && local(e.at) !== e.source.on) bad(`${at} ${p.id}: prueba del ${local(e.at)}, fuente del ${e.source.on}`); if (p.target.type !== 'task') cited(orgOfTarget(p), e.source, `propuesta ${p.id}`) }

    // --- Dinero: lo ganado son los contratos, y no se factura antes del primer contrato ---
    const won = d.deals.filter((x) => x.stage === 'ganado').map((x) => `${x.orgId} ${x.value}`).sort().join(), signed = d.contracts.map((c) => `${c.orgId} ${c.ceiling}`).sort().join()
    if (won !== signed) bad(`${at} ganado y contratos no coinciden: ${won} / ${signed}`)

    // --- Decisiones: GO y NO cambian algo que existe ---
    for (const x of d.decisions) {
      if (d.directorIds.includes(x.askedById)) bad(`${at} ${x.code}: la pide ${x.askedById}, que también la contesta`)
      for (const [k, e] of Object.entries(x.effects)) {
        const w = `${x.code} ${k}`
        if (!e.set?.length && !e.task) bad(`${at} ${w}: no cambia nada`)
        for (const [type, id, p] of e.set ?? []) {
          const rec = { deal: d.deals, org: d.orgs, contract: d.contracts, project: d.projects, task: d.tasks }[type].find((r) => r.id === id)
          if (!rec) { bad(`${at} ${w}: no existe ${type} ${id}`); continue }
          for (const [f, v] of Object.entries(p)) { const cur = f.split('.').reduce((o, q) => o?.[q], rec); if (cur === undefined && f !== 'lostReason') bad(`${at} ${w}: campo ${f}`); if (f.endsWith('ate')) work(v, `${w} ${f}`) }
          if (Object.entries(p).every(([f, v]) => JSON.stringify(f.split('.').reduce((o, q) => o?.[q], rec)) === JSON.stringify(v))) bad(`${at} ${w}: ${id} no cambia`)
        }
        ;(e.done ?? []).forEach((t) => need(T, t, w)); if (e.task) { need(J, e.task.projectId, w); if (!d.projects.find((j) => j.id === e.task.projectId)?.memberIds.includes(e.task.assigneeId)) bad(`${at} ${w}: ${e.task.assigneeId} no está en ${e.task.projectId}`) }
        ;(e.help ?? []).forEach((h) => need(new Set(d.help.map((r) => r.id)), h, w))
      }
    }
    for (const p of d.people) { need(J, p.nowProjectId, p.id); if (p.goals.length !== 3) bad(`${at} objetivos ${p.id}`) }
    for (const p of goalIds) {
      const f = d.focus[p.id] ?? []
      range(f.length, p.availability === 'vacaciones' ? 1 : 3, 3, `foco de ${p.id}`)
      f.forEach((t) => { need(T, t, `foco ${p.id}`); const tk = d.tasks.find((x) => x.id === t); if (tk?.assigneeId !== p.id) bad(`${at} foco ${t} no es de ${p.id}`); if (tk?.status === 'done') bad(`${at} foco ${t} ya hecha`) })
      if (p.availability !== 'vacaciones' && !d.asks.some((a) => a.toId === p.id)) bad(`${at} nadie espera nada de ${p.id}`)
      if (!d.drafts.some((a) => a.forId === p.id)) bad(`${at} sin borrador para ${p.id}`)
    }
    for (const j of d.projects) { need(O, j.orgId, j.id); need(P, j.ownerId, j.id); need(C, j.channelId, j.id); j.memberIds.forEach((p) => need(P, p, j.id)); j.startHere.people.forEach((p) => need(P, p.personId, j.id)); [...j.startHere.decisions, ...j.startHere.documents].forEach((x) => need(P, x.byId, j.id)); if (!d.tasks.some((t) => t.projectId === j.id)) bad(`${at} proyecto sin tareas ${j.id}`) }
    for (const t of d.tasks) { need(J, t.projectId, t.id); need(P, t.assigneeId, t.id); const j = d.projects.find((x) => x.id === t.projectId); if (j && !t.id.startsWith(j.key + '-')) bad(`${at} clave ${t.id}`); if (j && !j.memberIds.includes(t.assigneeId)) bad(`${at} ${t.id}: ${t.assigneeId} no está en ${j.id}`) }
    for (const x of [...d.asks, ...d.decisions, ...d.help, ...d.activity, ...d.drafts, ...d.calendar]) { need(J, x.projectId, x.id); need(O, x.orgId, x.id); need(D, x.dealId, x.id); need(T, x.taskId, x.id); for (const k of ['toId', 'fromId', 'askedById', 'actorId', 'forId']) need(P, x[k], x.id); (x.attendeeIds ?? x.helperIds ?? []).forEach((p) => need(P, p, x.id)); for (const k of ['since', 'at', 'readyAt']) if (x[k]) pastOk(x[k], x.id) }
    for (const x of [...d.deals, ...d.contracts, ...d.contacts, ...d.touchpoints]) { need(O, x.orgId, x.id); need(P, x.ownerId ?? x.personId, x.id); need(J, x.projectId, x.id) }
    for (const o of d.orgs) { need(P, o.ownerId, o.id); if (!d.contacts.some((c) => c.orgId === o.id && c.main)) bad(`${at} sin contacto ${o.id}`); if (!d.touchpoints.some((c) => c.orgId === o.id)) bad(`${at} sin historia ${o.id}`) }
    const sets = { deal: D, org: O, contract: K, project: J, task: T }
    for (const p of d.proposals) { need(sets[p.target.type], p.target.id, p.id); need(P, p.forId, p.id); pastOk(p.createdAt, p.id); p.evidence.forEach((e) => pastOk(e.at, p.id)); if (!p.changes.length && !p.createTask && !p.createContact) bad(`${at} propuesta vacía ${p.id}`)
      const rec = { deal: d.deals, org: d.orgs, contract: d.contracts, project: d.projects, task: d.tasks }[p.target.type].find((r) => r.id === p.target.id)
      for (const c of p.changes) { const cur = c.field.split('.').reduce((o, k) => o?.[k], rec); if (cur === undefined) bad(`${at} ${p.id}: campo ${c.field}`); if (cur === c.value) bad(`${at} ${p.id}: no cambia nada`); if (c.field === 'value' && !c.from.startsWith(cur.toLocaleString('de-DE'))) bad(`${at} ${p.id}: "antes" no coincide (${c.from} / ${cur})`) } }
    const sum = (a) => a.reduce((x, y) => x + y, 0)
    for (const c of d.contracts) if (Math.round(sum(d.invoices.filter((f) => f.contractId === c.id).map((f) => f.base))) !== c.invoiced) bad(`${at} ${c.id}: sus facturas no suman ${c.invoiced}`)
    ids(d.invoices, 'invoices'); ids(d.expenses, 'expenses')
    for (const f of [...d.invoices, ...d.expenses]) if (f.date > today) bad(`${at} ${f.id}: fecha futura ${f.date}`)
    range(d.invoices.filter((f) => !f.paidOn && f.due < today).length, 2, 2, 'facturas vencidas')
    d.absences.forEach((a) => { need(P, a.personId, a.id); if (a.to < a.from) bad(`${at} ausencia ${a.id}`) })
    for (const p of goalIds) { if (d.shifts[p.id]?.length !== 5) bad(`${at} horario de ${p.id}`); if ((p.availability !== 'disponible') !== d.absences.some((a) => a.personId === p.id && a.from <= today && a.to >= today)) bad(`${at} ausencia de ${p.id}`) }
    for (const c of d.contracts) if (c.invoiced > c.ceiling) bad(`${at} ${c.id} factura de más`)
    // Agenda: sin solapes por persona, y los bloques de foco no pisan reuniones de dirección.
    for (const p of goalIds) { const L = d.calendar.filter((c) => c.attendeeIds.includes(p.id)).sort((a, b) => a.start.localeCompare(b.start)); L.forEach((c, k) => { if (k && c.start < L[k - 1].end) bad(`${at} solape ${p.id}: ${L[k - 1].title} / ${c.title}`) }); if (p.availability === 'vacaciones') { if (L.length) bad(`${at} ${p.id} está de vacaciones y tiene reuniones`) } else for (let w = 0; w < 5; w++) if (d.calendar.some((c) => c.weekday === w) && !L.some((c) => c.weekday === w)) bad(`${at} ${p.id} sin agenda día ${w}`) }
    for (const boss of d.directorIds) {
    const dir2 = d.calendar.filter((c) => c.attendeeIds.includes(boss))
    if (!d.focusSuggestions.some((b) => b.personId === boss)) bad(`${at} ${boss} sin huecos`)
    for (const b of d.focusSuggestions.filter((b) => b.personId === boss)) { need(T, b.taskId, b.id); for (const c of dir2) if (b.start < c.end && c.start < b.end) bad(`${at} bloque ${b.id} pisa ${c.title}`) }
    // Horas de reuniones planificadas = agenda.
    for (let w = 0; w < 5; w++) { const cal = sum(dir2.filter((c) => c.weekday === w).map((c) => (new Date(c.end) - new Date(c.start)) / 36e5)); const plan = sum(d.time.filter((t) => t.personId === boss && t.weekday === w && t.kind === 'reuniones').map((t) => t.planH)); if (Math.abs(cal - plan) > 0.01) bad(`${at} ${boss} día ${w}: agenda ${cal} h, plan ${plan} h`) }
    }
    d.time.forEach((t) => need(J, t.projectId, 'tiempo'))
    const text = JSON.stringify(d)
    if (BANNED.test(text)) bad(`${at} palabra prohibida: ${text.match(BANNED)[0]}`)
    for (const m of text.matchAll(/[\w.-]+@[\w.-]+/g)) if (!m[0].endsWith('.example')) bad(`${at} correo no ficticio ${m[0]}`)
  }
}
rmSync(dir, { recursive: true, force: true })
console.log(errors ? `${errors} errores` : `Datos correctos en ${NOWS.length} fechas x ${brands} marcas`)
process.exit(errors ? 1 : 0)
