import { ArrowLeft, Check, FileText, Hash, Plus, Trash2 } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { Avatar, EmptyState } from '@/components/shared'
import { ToastSlot } from '@/components/toast'
import { Badge, Button, Input, Switch, Textarea } from '@/components/ui'
import { type Conv, dmId, type Flow, type Msg } from '@/data/slack-extra'
import { fmtDate, fmtWhen, plural } from '@/lib/format'
import { channelOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useSlack } from '@/state/slack'
import { Campo, Select } from './campos'
import { Archivos } from './Mensaje'
import { Texto } from './Texto'
import { convLabel, encodeAll, plainText } from './util'

function Marco({ title, text, children, action }: { title: string; text?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section aria-label={title} className="flex min-h-0 min-w-0 flex-col bg-card">
      <header className="flex items-center gap-2 border-b px-4 py-3 lg:px-5"><Link to="/slack?vista=lista" aria-label="Volver a las conversaciones" className="-ml-2 grid size-9 place-items-center rounded-lg text-soft hover:bg-muted lg:hidden"><ArrowLeft size={19} /></Link><div className="min-w-0 flex-1"><h2 className="text-base">{title}</h2>{text && <p className="text-[13px] text-muted-foreground">{text}</p>}</div>{action}</header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      <ToastSlot className="px-3 py-2" />
    </section>
  )
}
const Vacio = ({ title, text }: { title: string; text: string }) => <div className="p-5"><EmptyState title={title} text={text} /></div>

/** Un mensaje en una lista: abre su conversación. */
function Fila({ m, note, action, thread }: { m: Msg; note?: ReactNode; action?: ReactNode; thread?: boolean }) {
  const { ds } = useHub()
  const who = personOf(ds, m.authorId)!
  return (
    <li className="flex items-start gap-3 px-5 py-3.5 hover:bg-muted/50">
      <Avatar person={who} size={34} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground"><Link to={`/slack?canal=${m.channelId}&mensaje=${m.threadOf ?? m.id}${thread || m.threadOf ? '&hilo=1' : ''}`} className="text-sm font-semibold text-foreground hover:underline">{who.name}</Link>{convLabel(channelOf(ds, m.channelId))}, {fmtWhen(m.at)}{note}</p>
        <Texto text={m.text} className="max-w-[80ch] text-sm leading-relaxed" />
        <Archivos m={m} />
      </div>
      {action}
    </li>
  )
}
const flat = (list: Msg[]) => list.flatMap((m) => [m, ...m.replies] as Msg[])

export function Hilos() {
  const { ds, me } = useHub()
  const rows = (ds.messages as Msg[]).filter((m) => m.replies.length && [m, ...m.replies].some((x) => x.authorId === me.id || x.mentions.includes(me.id))).sort((a, b) => b.replies.at(-1)!.at.localeCompare(a.replies.at(-1)!.at))
  return <Marco title="Hilos" text="Las conversaciones en las que participas">{rows.length ? <ul className="divide-y">{rows.map((m) => <Fila key={m.id} m={m} thread note={<Badge tone="primary">{plural(m.replies.length, 'respuesta')}</Badge>} />)}</ul> : <Vacio title="Sin hilos" text="Aquí salen los hilos en los que escribes o te nombran." />}</Marco>
}

export function Actividad() {
  const { ds, me } = useHub()
  const sl = useSlack()
  const [f, setF] = useState<'todo' | 'menciones' | 'reacciones' | 'recordatorios'>('todo')
  const msgs = flat(ds.messages as Msg[])
  const answered = (m: Msg) => (ds.messages.find((x) => x.id === (m.threadOf ?? m.id))?.replies ?? []).some((r) => r.authorId === me.id && r.at > m.at)
  const rows = [
    ...msgs.filter((m) => m.mentions.includes(me.id)).map((m) => ({ k: 'menciones', at: m.at, el: <Fila key={`m${m.id}`} m={m} note={answered(m) ? <Badge tone="ok">Contestado</Badge> : <Badge tone="warn">Te nombra</Badge>} /> })),
    ...msgs.filter((m) => m.authorId === me.id && (m.reactions?.length || Object.values(sl.rx[m.id] ?? {}).some((x) => x.some((id) => id !== me.id)))).map((m) => ({ k: 'reacciones', at: m.at, el: <Fila key={`r${m.id}`} m={m} note={<Badge>Han reaccionado</Badge>} /> })),
    ...sl.my.reminders.filter((r) => r.fired).map((r) => ({ k: 'recordatorios', at: r.at, el: <li key={r.id} className="flex items-center gap-3 px-5 py-3.5 text-sm"><span className="text-lg">⏰</span><span className="min-w-0 flex-1"><span className="block font-medium">{r.text}</span><span className="text-[13px] text-muted-foreground">Recordatorio, {fmtWhen(r.at)}</span></span>{r.convId && <Button size="sm" variant="outline" asChild><Link to={`/slack?canal=${r.convId}&mensaje=${r.msgId}`}>Ver</Link></Button>}<Button size="sm" variant="ghost" onClick={() => sl.unremind(r.id)}>Hecho</Button></li> })),
  ].filter((r) => f === 'todo' || r.k === f).sort((a, b) => b.at.localeCompare(a.at))
  return (
    <Marco title="Actividad" text="Lo que necesita tu atención">
      <div role="group" aria-label="Filtrar" className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none]">{([['todo', 'Todo'], ['menciones', 'Menciones'], ['reacciones', 'Reacciones'], ['recordatorios', 'Recordatorios']] as const).map(([id, l]) => <button key={id} type="button" aria-pressed={f === id} onClick={() => setF(id)} className={cn('h-8 shrink-0 rounded-full border px-3 text-[13px]', f === id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{l}</button>)}</div>
      {rows.length ? <ul className="divide-y border-t">{rows.map((r) => r.el)}</ul> : <Vacio title="Todo al día" text="Aquí salen menciones, reacciones y recordatorios." />}
    </Marco>
  )
}

export function Guardados() {
  const { ds } = useHub()
  const sl = useSlack()
  const all = flat(ds.messages as Msg[])
  const rows = sl.my.saved.map((s) => ({ ...s, m: all.find((m) => m.id === s.id) })).filter((s) => s.m).sort((a, b) => Number(!!a.done) - Number(!!b.done))
  return <Marco title="Más tarde" text="Mensajes que has guardado">{rows.length ? <ul className="divide-y">{rows.map((s) => <Fila key={s.id} m={s.m!} note={s.done && <Badge tone="ok">Hecho</Badge>} action={<span className="flex shrink-0 gap-1"><Button size="icon-sm" variant="ghost" aria-label={s.done ? 'Volver a pendientes' : 'Marcar como hecho'} title={s.done ? 'Volver a pendientes' : 'Hecho'} onClick={() => sl.savedDone(s.id)}><Check size={16} /></Button><Button size="icon-sm" variant="ghost" aria-label="Quitar" title="Quitar" onClick={() => sl.save(s.id)}><Trash2 size={15} /></Button></span>} />)}</ul> : <Vacio title="Nada guardado" text="En un mensaje, pulsa el marcador para verlo aquí." />}</Marco>
}

export function Pendientes() {
  const { ds } = useHub()
  const sl = useSlack()
  const line = (key: string, title: ReactNode, text: string, actions: ReactNode) => <li key={key} className="flex items-center gap-3 px-5 py-3 text-sm"><span className="min-w-0 flex-1"><span className="block text-[13px] text-muted-foreground">{title}</span><span className="line-clamp-2">{plainText(ds, text)}</span></span>{actions}</li>
  const drafts = Object.entries(sl.my.drafts).map(([key, text]) => { const parent = ds.messages.find((m) => m.id === key); return { key, text, conv: parent?.channelId ?? key, parent } })
  const next = sl.my.reminders.filter((r) => !r.fired)
  const bloque = (t: string, rows: ReactNode[]) => rows.length > 0 && <section><h3 className="border-b bg-muted/60 px-5 py-2 font-sans text-[13px] font-semibold tracking-normal text-soft">{t}</h3><ul className="divide-y border-b">{rows}</ul></section>
  return (
    <Marco title="Borradores y envíos" text="Lo que has dejado a medias o programado">
      {bloque('Borradores', drafts.map((d) => line(d.key, <>{convLabel(channelOf(ds, d.conv))}{d.parent && ', en un hilo'}</>, d.text, <><Button size="sm" variant="outline" asChild><Link to={`/slack?canal=${d.conv}${d.parent ? `&mensaje=${d.key}&hilo=1` : ''}`}>Seguir</Link></Button><Button size="icon-sm" variant="ghost" aria-label="Borrar el borrador" onClick={() => sl.draft(d.key, '')}><Trash2 size={15} /></Button></>)))}
      {bloque('Programados', sl.my.scheduled.map((s) => line(s.id, <>{convLabel(channelOf(ds, s.convId))}, {fmtWhen(s.at)}</>, s.text, <><Button size="sm" variant="outline" onClick={() => { sl.unschedule(s.id); sl.post(s.convId, s.text, { threadOf: s.threadOf }) }}>Enviar ya</Button><Button size="icon-sm" variant="ghost" aria-label="Cancelar el envío" onClick={() => sl.unschedule(s.id)}><Trash2 size={15} /></Button></>)))}
      {bloque('Recordatorios', next.map((r) => line(r.id, fmtWhen(r.at), r.text, <Button size="icon-sm" variant="ghost" aria-label="Borrar el recordatorio" onClick={() => sl.unremind(r.id)}><Trash2 size={15} /></Button>)))}
      {!drafts.length && !sl.my.scheduled.length && !next.length && <Vacio title="Nada pendiente" text="Aquí salen los borradores, los mensajes programados y los recordatorios." />}
    </Marco>
  )
}

export function ArchivosTodos() {
  const { ds, me } = useHub()
  const [q, setQ] = useState('')
  const rows = flat(ds.messages as Msg[]).filter((m) => m.files?.some((f) => f.name.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.at.localeCompare(a.at))
  const docs = ds.projects.filter((p) => p.channelId && ds.channels.some((c) => c.id === p.channelId && c.memberIds.includes(me.id))).flatMap((p) => p.startHere.documents.map((d) => ({ ...d, p }))).filter((d) => d.title.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.updated.localeCompare(a.updated))
  return (
    <Marco title="Archivos" text="De tus conversaciones y sus proyectos">
      <div className="px-5 pt-4"><Input aria-label="Buscar archivos" placeholder="Buscar archivos" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" /></div>
      {rows.length > 0 && <ul className="mt-2 divide-y">{rows.map((m) => <Fila key={m.id} m={m} />)}</ul>}
      <ul className="grid gap-2 p-5 sm:grid-cols-2 2xl:grid-cols-3">{docs.map((d) => <li key={d.p.id + d.title}><Link to={`/slack?canal=${d.p.channelId}`} className="flex h-full items-center gap-3 rounded-lg border px-3 py-2.5 text-sm hover:border-ring"><FileText size={18} className="shrink-0 text-primary" aria-hidden /><span className="min-w-0"><span className="block truncate font-medium">{d.title}</span><span className="block truncate text-xs text-muted-foreground">{d.p.name} · {personOf(ds, d.byId)?.name}, {fmtDate(d.updated)}</span></span></Link></li>)}</ul>
      {!rows.length && !docs.length && <Vacio title="Sin archivos" text="Prueba con otra palabra." />}
    </Marco>
  )
}

/** Busca en mensajes, canales y personas. Filtros: de:marina, en:ventas, tiene:archivo. */
export function Buscar({ q }: { q: string }) {
  const { ds, me } = useHub()
  const low = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const tag = (k: string) => q.match(new RegExp(`(?:^|\\s)${k}:([^\\s]+)`, 'i'))?.[1]
  const by = tag('de'), inn = tag('en')?.replace(/^#/, ''), has = tag('tiene')
  const words = low(q.replace(/(?:^|\s)(de|en|tiene):[^\s]+/gi, ' ')).split(/\s+/).filter(Boolean)
  const hit = (s: string) => words.every((w) => low(s).includes(w))
  const msgs = flat(ds.messages as Msg[]).filter((m) => hit(plainText(ds, m.text) + (m.files ?? []).map((f) => ` ${f.name}`).join('')) && (!by || (by === 'mí' || by === 'mi' ? m.authorId === me.id : low(personOf(ds, m.authorId)?.name ?? '').includes(low(by)))) && (!inn || low(channelOf(ds, m.channelId)?.name ?? '').includes(low(inn))) && (!has || (has.startsWith('arch') ? !!m.files?.length : has.startsWith('tarea') ? !!m.linkedTaskId : /https?:/.test(m.text)))).sort((a, b) => b.at.localeCompare(a.at))
  const plain = !by && !inn && !has && words.length > 0
  const chans = plain ? (ds.channels as Conv[]).filter((c) => !c.dm && hit(`${c.name} ${c.topic}`)) : []
  const people = plain ? ds.people.filter((p) => p.id !== me.id && hit(`${p.name} ${p.role}`)) : []
  const chip = 'inline-flex items-center gap-2 rounded-full bg-boton py-1 pr-3 pl-1.5 text-sm font-medium hover:bg-boton-hover'
  return (
    <Marco title={`«${q}»`} text={`${plural(msgs.length, 'mensaje')} · Afina con de:nombre, en:canal o tiene:archivo`}>
      {(chans.length > 0 || people.length > 0) && <div className="flex flex-wrap gap-2 border-b px-5 py-3">{chans.map((c) => <Link key={c.id} to={`/slack?canal=${c.id}`} className={cn(chip, 'pl-3')}><Hash size={14} aria-hidden />{c.name}</Link>)}{people.map((p) => <Link key={p.id} to={`/slack?canal=${dmId(me.id, p.id)}`} className={chip}><Avatar person={p} size={22} />{p.name}</Link>)}</div>}
      {msgs.length ? <ul className="divide-y">{msgs.slice(0, 60).map((m) => <Fila key={m.id} m={m} />)}</ul> : <Vacio title="Ningún mensaje" text="Prueba con otra palabra o quita algún filtro." />}
    </Marco>
  )
}

const WHEN: Record<Flow['trigger'], string> = { hora: 'Cada día a una hora', entrada: 'Cuando alguien entra', reaccion: 'Cuando reaccionas con un emoji' }
export function Automatizaciones() {
  const { ds, me } = useHub()
  const sl = useSlack()
  const mine = (ds.channels as Conv[]).filter((c) => !c.dm && c.memberIds.includes(me.id))
  const blank = { name: '', convId: mine[0]?.id ?? '', trigger: 'hora' as Flow['trigger'], time: '09:00', emoji: '✅', text: '' }
  const [f, setF] = useState<typeof blank | null>(null)
  return (
    <Marco title="Automatizaciones" text="Mensajes que salen solos" action={<Button size="sm" disabled={!mine.length} onClick={() => setF(f ? null : blank)}><Plus size={14} aria-hidden />Nueva</Button>}>
      {f && (
        <form onSubmit={(e) => { e.preventDefault(); sl.saveFlow({ ...f, name: f.name.trim(), text: encodeAll(ds, f.text.trim()) }); setF(null) }} className="grid gap-3 border-b bg-muted/40 p-5 sm:grid-cols-2">
          <Campo label="Nombre"><Input autoFocus value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Campo>
          <Campo label="Canal"><Select value={f.convId} onChange={(convId) => setF({ ...f, convId })} options={mine.map((c) => ({ value: c.id, label: `#${c.name}` }))} /></Campo>
          <Campo label="Cuándo"><Select value={f.trigger} onChange={(trigger) => setF({ ...f, trigger })} options={(Object.keys(WHEN) as Flow['trigger'][]).map((k) => ({ value: k, label: WHEN[k] }))} /></Campo>
          {f.trigger === 'hora' && <Campo label="Hora"><Input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Campo>}
          {f.trigger === 'reaccion' && <Campo label="Emoji"><Input value={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.value.trim() })} /></Campo>}
          <Campo label="Mensaje" className="sm:col-span-2"><Textarea rows={2} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Campo>
          <div className="flex gap-2 sm:col-span-2"><Button size="sm" type="submit" disabled={!f.name.trim() || !f.text.trim() || (f.trigger === 'reaccion' && !f.emoji)}>Crear</Button><Button size="sm" type="button" variant="ghost" onClick={() => setF(null)}>Cancelar</Button></div>
        </form>
      )}
      <ul className="divide-y">{sl.flows.filter((x) => channelOf(ds, x.convId)).map((x) => <li key={x.id} className="flex items-center gap-4 px-5 py-3.5 text-sm"><Switch checked={x.on} onCheckedChange={() => sl.toggleFlow(x.id)} aria-label={x.name} /><span className="min-w-0 flex-1"><span className="block font-medium">{x.name}</span><span className="block text-[13px] text-muted-foreground">{convLabel(channelOf(ds, x.convId))} · {x.trigger === 'hora' ? `cada día a las ${x.time}` : x.trigger === 'reaccion' ? `al reaccionar con ${x.emoji}` : 'cuando alguien entra'}</span><span className="line-clamp-1 text-soft">{plainText(ds, x.text)}</span></span><Button size="icon-sm" variant="ghost" aria-label={`Eliminar ${x.name}`} onClick={() => sl.dropFlow(x.id)}><Trash2 size={15} /></Button></li>)}</ul>
      <p className="px-5 py-4 text-[13px] text-muted-foreground">Funcionan mientras la maqueta está abierta.</p>
    </Marco>
  )
}
