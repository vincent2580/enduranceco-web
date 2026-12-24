// Prueba todas las acciones simuladas sobre los datos, en los 2 aspectos, en un navegador real.
import { build } from 'esbuild'
import { chromium } from 'playwright'

const { outputFiles } = await build({ entryPoints: ['scripts/actions-harness.tsx'], bundle: true, write: false, format: 'iife', jsx: 'automatic', alias: { '@': './src' }, define: { 'process.env.NODE_ENV': '"development"' }, logLevel: 'error' })
const browser = await chromium.launch()
const page = await browser.newPage()
page.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1 })
await page.route('http://hub.test/**', (r) => r.request().url().endsWith('.js')
  ? r.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text })
  : r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><div id="root"></div><script src="/h.js"></script>' }))

for (const skin of ['endurance', 'generico']) {
  await page.goto(`http://hub.test/?skin=${skin}`)
  await page.waitForFunction(() => window.hub)
  const res = await page.evaluate(async () => {
    const out = []
    const wait = () => new Promise((r) => setTimeout(r, 30))
    const check = (name, ok) => out.push([name, !!ok])
    const H = () => window.hub, S = window.sel
    const start = JSON.stringify(H().ds)
    const directorId = H().ds.directorIds[0]
    check('empieza sin cambios', H().actionCount === 0)

    const ch = S.myChannels(H().ds, directorId)[0]
    H().actions.sendMessage(ch.id, 'Hola, esto es una prueba'); await wait()
    let list = S.channelMessages(H().ds, ch.id), last = list.at(-1)
    check('enviar mensaje: último del canal, vía Asistente, a nombre de la persona', last.text === 'Hola, esto es una prueba' && last.viaAsistente && last.authorId === directorId)
    H().actions.sendMessage(ch.id, '   '); await wait()
    check('un mensaje vacío no se envía', S.channelMessages(H().ds, ch.id).length === list.length)
    H().actions.sendMessage(ch.id, 'En el hilo', { threadOf: list[0].id }); await wait()
    check('responder en hilo', S.channelMessages(H().ds, ch.id)[0].replies.at(-1).text === 'En el hilo' && S.channelMessages(H().ds, ch.id).length === list.length)

    const A = () => window.acc, day = A().items.find((x) => x.day).day, first = H().ds.messages[0]
    A().save({ id: 'prueba', kind: 'reunion', title: 'Prueba', day, time: '10:00', min: 30, who: [directorId], done: false, from: 'propia' }, { extraSubs: ['Una', 'Otra'], meId: directorId, messageId: first.id }); await wait()
    check('acción nueva: con sus 2 subtareas y enlazada al mensaje', A().subs('prueba').length === 2 && A().links[first.id] === 'prueba')
    const was = A().subs('prueba').map((x) => x.day)
    A().move(A().find('prueba'), { day: '2099-01-15', time: '11:00' }); await wait()
    check('al cambiar de día, sus subtareas van con ella', A().find('prueba').time === '11:00' && A().subs('prueba').every((x, k) => x.day !== was[k]))
    check('sale en el calendario', H().ds.calendar.some((c) => c.id === 'prueba'))
    A().toggle(A().subs('prueba')[0]); await wait()
    check('marcar una subtarea', A().progress('prueba').done === 1)
    H().actions.linkMessage(H().ds.messages[0].id, H().ds.projects[1].id); await wait()
    check('vincular mensaje a proyecto', H().ds.messages[0].linkedProjectId === H().ds.projects[1].id)

    const other = S.myChannels(H().ds, directorId).find((c) => S.unreadCount(H().ds, c.id, directorId, H().readAt) > 0)
    H().actions.markRead(other.id); await wait()
    check('marcar canal como leído', S.unreadCount(H().ds, other.id, directorId, H().readAt) === 0)

    const deal = H().ds.deals.find((d) => d.stage === 'propuesta'), pipe = S.money(H().ds).pipeline
    H().actions.moveDeal(deal.id, 'ganado'); await wait()
    check('mover negocio cambia etapa y total', H().ds.deals.find((d) => d.id === deal.id).stage === 'ganado' && S.money(H().ds).pipeline === pipe - deal.value)

    for (const p of [...H().ds.proposals]) {
      const n = { t: H().ds.tasks.length, c: H().ds.contacts.length }
      const edited = p.changes[0]?.input === 'importe' ? { [p.changes[0].field]: 12345 } : {}
      H().actions.acceptProposal(p.id, edited); await wait()
      const rows = { deal: 'deals', org: 'orgs', contract: 'contracts', project: 'projects', task: 'tasks' }[p.target.type]
      const rec = H().ds[rows].find((r) => r.id === p.target.id)
      const ok = p.changes.every((c) => c.field.split('.').reduce((o, k) => o[k], rec) === (edited[c.field] ?? c.value))
        && (!p.createTask || H().ds.tasks.length === n.t + 1) && (!p.createContact || H().ds.contacts.length === n.c + 1)
      check(`aceptar propuesta ${p.id}`, ok && !H().ds.proposals.some((x) => x.id === p.id) && H().ds.asistenteHistory[0].text === p.title)
    }

    const d = H().ds.decisions.find((x) => x.taskId) ?? H().ds.decisions[0]
    H().actions.answerDecision(d.id, 'go'); await wait()
    check('GO: sale de la lista, queda contestada y cierra su tarea', !H().ds.decisions.some((x) => x.id === d.id) && H().answered[0].id === d.id && H().answered[0].answer === 'go' && (!d.taskId || S.taskOf(H().ds, d.taskId).status === 'done'))
    H().actions.answerDecision(H().ds.decisions[0].id, 'no'); await wait()
    check('NO', H().answered.length === 2 && H().answered.some((x) => x.answer === 'no'))

    // Cada decisión, con GO y con NO: aplica todos sus cambios y se puede deshacer restableciendo.
    for (const answer of ['go', 'no']) {
      H().actions.reset(); await wait()
      for (const d of [...H().ds.decisions]) {
        const tasks = H().ds.tasks.length, e = d.effects[answer]
        H().actions.answerDecision(d.id, answer); await wait()
        const table = { deal: 'deals', org: 'orgs', contract: 'contracts', project: 'projects', task: 'tasks' }
        const set = (e.set ?? []).every(([type, id, p]) => { const rec = H().ds[table[type]].find((r) => r.id === id); return Object.entries(p).every(([f, v]) => JSON.stringify(f.split('.').reduce((o, k) => o?.[k], rec)) === JSON.stringify(v)) })
        const done = [d.taskId, ...(e.done ?? [])].filter(Boolean).every((t) => S.taskOf(H().ds, t).status === 'done')
        const gone = !H().ds.asks.some((a) => e.asks?.includes(a.id)) && !H().ds.drafts.some((x) => e.drafts?.includes(x.id)) && !H().ds.help.some((x) => e.help?.includes(x.id))
        const a = H().answered.find((x) => x.id === d.id)
        check(`${answer.toUpperCase()} a ${d.code}: cambia los datos`, set && done && gone && H().ds.tasks.length === tasks + (e.task ? 1 : 0) && a.result.startsWith(e.result) && a.byId === H().me.id)
      }
    }
    H().actions.reset(); await wait()

    // Slack como el de verdad: lo público es de todos; lo privado, solo de sus miembros.
    const secret = H().ds.channels.find((c) => c.private)
    const outside = H().ds.people.find((p) => !p.isAgent && !secret.memberIds.includes(p.id))
    check('un miembro ve el canal privado', !!secret && H().ds.messages.some((m) => m.channelId === secret.id))
    H().actions.setPerson(outside.id); await wait()
    check('quien no es miembro no ve el canal privado ni sus mensajes', !H().ds.channels.some((c) => c.private) && !H().ds.messages.some((m) => m.channelId === secret.id))
    const pub = H().ds.channels.find((c) => !c.memberIds.includes(outside.id))
    if (pub) {
      H().actions.sendMessage(pub.id, 'Hola a todos'); await wait()
      check('escribir en un canal público ajeno une a la persona', H().ds.channels.find((c) => c.id === pub.id).memberIds.includes(outside.id) && S.channelMessages(H().ds, pub.id).at(-1).authorId === outside.id)
    }
    check('quien no dirige no puede contestar', !H().isDirector)
    if (H().ds.directorIds[1]) {
      H().actions.setPerson(H().ds.directorIds[1]); await wait()
      H().actions.answerDecision(H().ds.decisions[0].id, 'go'); await wait()
      check('el segundo socio contesta y queda su nombre', H().isDirector && H().answered[0].byId === H().ds.directorIds[1])
    }
    H().actions.reset(); await wait()

    const row = H().ds.help.find((x) => !x.helperIds.includes(H().me.id))
    H().actions.toggleHelp(row.id); await wait()
    const on = H().ds.help.find((x) => x.id === row.id).helperIds.includes(H().me.id)
    H().actions.toggleHelp(row.id); await wait()
    check('"Yo puedo ayudar" se pone y se quita', on && !H().ds.help.find((x) => x.id === row.id).helperIds.includes(H().me.id))

    const cal = H().ds.calendar.length, b = H().ds.focusSuggestions[0].id
    H().actions.toggleBlock(b); await wait()
    const added = H().ds.calendar.length === cal + 1 && H().protectedBlocks.includes(b)
    H().actions.toggleBlock(b); await wait()
    check('proteger tiempo lo pone en la agenda y se puede quitar', added && H().ds.calendar.length === cal)

    check('sin permiso, el resumen no dice importes', !S.morningBrief(H().ds, directorId, false).join(' ').includes('€'))
    check('el resumen de la mañana usa las decisiones que quedan', S.morningBrief(H().ds, directorId, true)[0].startsWith(String(H().ds.decisions.length)))
    const w = S.weekTime(H().ds, directorId), sum = (o) => Object.values(o).reduce((a, x) => a + x, 0)
    check('horas: por día y por proyecto suman lo mismo', Math.abs(w.filter((x) => x.real).reduce((a, x) => a + sum(x.real), 0) - S.timeByProject(H().ds, directorId).reduce((a, x) => a + x.realH, 0)) < 0.001)

    H().actions.reset(); await wait()
    check('restablecer deja los datos como al principio', JSON.stringify(H().ds) === start && H().actionCount === 0)
    return out
  })
  const bad = res.filter(([, ok]) => !ok)
  console.log(`${skin}: ${res.length - bad.length} de ${res.length} correctas`)
  bad.forEach(([n]) => { console.log('  FALLO', n); process.exitCode = 1 })
}
await browser.close()
