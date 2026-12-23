import { FilePenLine, FileText, Hash, Mail, MessageCircle, Mic, NotebookPen, Phone, Plus, Upload } from 'lucide-react'
import { type ChangeEvent, type FormEvent, useRef, useState } from 'react'
import { EmptyState, PersonChip, ProjectLink, SourceChip, TaskCheck } from '@/components/shared'
import { Button, Card, Input, Progress, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { callsOf, chatOf, docsOf, extra, notesOf } from '@/data/ficha'
import type { Contact, Org, Source } from '@/data/types'
import { toDay } from '@/data/build'
import { capital, daysFromToday, fmtDate, fmtLong, fmtMoney, fmtTime, plural } from '@/lib/format'
import { orgContracts } from '@/lib/selectors'
import { useHub } from '@/state/hub'
import { story } from '../clientes/extra-data'

type Kind = 'correo' | 'llamada' | 'mensaje' | 'reunion' | 'nota' | 'cambio' | 'documento'
const KIND: Record<Kind, { label: string; icon: typeof Mail }> = {
  correo: { label: 'Correo', icon: Mail }, llamada: { label: 'Llamada', icon: Phone }, mensaje: { label: 'Mensaje', icon: MessageCircle }, reunion: { label: 'Reunión', icon: Mic },
  nota: { label: 'Nota', icon: NotebookPen }, cambio: { label: 'Cambio', icon: FilePenLine }, documento: { label: 'Documento', icon: FileText },
}
interface Item { id: string; at: string; kind: Kind; title: string; text?: string; byId?: string; client?: string; source?: Source; slack?: boolean }

/** Todo lo que ha pasado con el cliente, venga de donde venga. */
function useItems(org: Org, people: Contact[]): Item[] {
  const { ds } = useHub()
  return [
    ...story(ds, org).map((s): Item => ({ id: s.id, at: s.at, kind: s.kind === 'slack' ? 'mensaje' : s.kind, title: s.title, text: s.text, byId: s.personId, source: s.source, slack: s.kind === 'slack' })),
    ...people.flatMap((p) => chatOf(ds, org, people, p).msgs.map((m): Item => ({ id: m.id, at: m.at, kind: 'mensaje', title: m.byId ? `Enviado a ${p.name}` : `Recibido de ${p.name}`, text: m.file ?? m.text, byId: m.byId ?? undefined, client: m.byId ? undefined : p.name }))),
    ...callsOf(ds, org, people).map((c): Item => ({ ...c, kind: 'llamada' })),
    ...notesOf(ds, org, people).map((n): Item => ({ id: n.id, at: n.at, kind: 'nota', title: n.text, byId: n.byId })),
    ...docsOf(ds, org).map((d): Item => ({ id: d.id, at: d.at, kind: 'documento', title: d.title, text: d.kind, byId: d.byId ?? undefined })),
  ].map((x) => ({ ...x, at: new Date(x.at).toISOString() })).sort((a, b) => b.at.localeCompare(a.at))
}

function Linea({ items, empty }: { items: Item[]; empty: string }) {
  const [all, setAll] = useState(false)
  const rows = all ? items : items.slice(0, 12)
  const days = [...new Set(rows.map((r) => toDay(new Date(r.at))))]
  if (!items.length) return <EmptyState title={empty} />
  return (
    <>
      {days.map((d) => (
        <section key={d} className="mb-1">
          <h3 className="mb-3 font-sans text-[13px] font-semibold tracking-normal">{capital(fmtLong(d))}</h3>
          <ol>
            {rows.filter((r) => toDay(new Date(r.at)) === d).map((r) => {
              const Icon = r.slack ? Hash : KIND[r.kind].icon
              return (
                <li key={r.id} className="relative flex gap-3 pb-4">
                  <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Icon size={15} aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px] text-muted-foreground"><time dateTime={r.at} className="tnum">{fmtTime(r.at)}</time><span className="font-medium text-primary">{r.slack ? 'Slack' : KIND[r.kind].label}</span>{r.byId && <PersonChip id={r.byId} size={16} />}</p>
                    <p className={r.kind === 'mensaje' && !r.slack ? 'text-[13px] text-soft' : 'text-sm font-medium break-words'}>{r.title}</p>
                    {r.text && <p className={r.kind === 'mensaje' && !r.slack ? 'text-sm break-words' : 'line-clamp-3 text-sm break-words text-soft'}>{r.kind === 'mensaje' && !r.slack ? `«${r.text}»` : r.text}</p>}
                    {r.source && <SourceChip source={r.source} className="mt-1.5" />}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {items.length > 12 && <Button variant="outline" size="sm" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver todo (${items.length})`}</Button>}
    </>
  )
}

function Tareas({ org }: { org: Org }) {
  const { ds, me, actions } = useHub()
  const [text, setText] = useState('')
  const own = extra(org).fichaTasks ?? []
  const tasks = ds.tasks.filter((t) => ds.projects.some((p) => p.id === t.projectId && p.orgId === org.id)).sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done'))
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { fichaTasks: [{ id: `tarea-${at}`, at, byId: me.id, text: text.trim(), done: false }, ...own] }, 'Tarea creada')
    setText('')
  }
  return (
    <>
      <form onSubmit={add} className="mb-3 flex gap-2"><Input aria-label="Tarea nueva" value={text} onChange={(e) => setText(e.target.value)} placeholder="Enviar las fechas a compras" /><Button type="submit" variant="outline" disabled={!text.trim()}><Plus size={15} aria-hidden />Añadir</Button></form>
      {!own.length && !tasks.length && <EmptyState title="Sin tareas con este cliente" />}
      <ul className="divide-y">
        {own.map((t) => (
          <li key={t.id} className="flex items-start gap-3 py-3 text-sm">
            <input type="checkbox" aria-label={`Hecha: ${t.text}`} checked={t.done} onChange={() => actions.updateRecord('org', org.id, { fichaTasks: own.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }, t.done ? 'Tarea abierta' : 'Tarea hecha')} className="mt-0.5 size-5 shrink-0 accent-primary" />
            <span className="min-w-0 flex-1"><span className={t.done ? 'text-muted-foreground line-through' : 'font-medium'}>{t.text}</span><PersonChip id={t.byId} size={16} className="mt-1 flex text-[13px] text-muted-foreground" /></span>
          </li>
        ))}
        {tasks.map((t) => (
          <li key={t.id} className="flex items-start gap-3 py-3 text-sm">
            <TaskCheck task={t} size={20} />
            <span className="min-w-0 flex-1"><span className={t.status === 'done' ? 'text-muted-foreground line-through' : 'font-medium'}>{t.title}</span><span className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-muted-foreground"><PersonChip id={t.assigneeId} size={16} />{t.due && <span>{fmtDate(t.due)}</span>}<ProjectLink id={t.projectId} /></span></span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Documentos({ org }: { org: Org }) {
  const { ds, me, actions } = useHub()
  const file = useRef<HTMLInputElement>(null)
  const docs = docsOf(ds, org)
  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { fichaDocs: [...(extra(org).fichaDocs ?? []), { id: `doc-${at}`, at, byId: me.id, title: f.name, kind: `${Math.max(1, Math.round(f.size / 1024))} KB` }] }, 'Documento añadido (simulado)')
  }
  return (
    <>
      <Button variant="outline" size="sm" className="mb-2" onClick={() => file.current!.click()}><Upload size={15} aria-hidden />Añadir documento</Button>
      <input ref={file} type="file" onChange={upload} className="hidden" aria-label="Añadir documento" />
      {!docs.length && <EmptyState title="Sin documentos todavía" />}
      <ul className="divide-y">
        {docs.map((d) => (
          <li key={d.id} className="flex items-center gap-3 py-3 text-sm">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><FileText size={17} aria-hidden /></span>
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{d.title}</span><span className="block truncate text-[13px] text-muted-foreground">{capital(d.kind)}</span></span>
            <span className="tnum shrink-0 text-[13px] text-muted-foreground">{fmtDate(d.at)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Contratos({ org }: { org: Org }) {
  const { ds } = useHub()
  return (
    <ul className="divide-y">
      {orgContracts(ds, org.id).map((c) => {
        const left = daysFromToday(c.end)
        const share = Math.round((c.invoiced / c.ceiling) * 100)
        return (
          <li key={c.id} className="py-3 text-sm">
            <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="font-medium">{c.title}</span><span className="tnum"><span className="font-semibold">{fmtMoney(c.ceiling)}</span> <span className="text-muted-foreground">como máximo</span></span></p>
            <Progress value={share} label={`Facturado de ${c.title}`} className="my-2" />
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-muted-foreground"><span className="tnum">Facturado {fmtMoney(c.invoiced)}, {share} %</span><span>Del {fmtDate(c.start)} al {fmtDate(c.end)}</span><span className={left <= 60 ? 'font-medium text-warn' : undefined}>{left >= 0 ? `Quedan ${plural(left, 'día')}` : 'Terminado'}</span><ProjectLink id={c.projectId} /></p>
          </li>
        )
      })}
    </ul>
  )
}

export function Actividad({ org, people, onMail, onCall }: { org: Org; people: Contact[]; onMail: () => void; onCall: () => void }) {
  const { ds } = useHub()
  const items = useItems(org, people)
  const of = (k: Kind) => items.filter((i) => i.kind === k)
  const contracts = orgContracts(ds, org.id).length
  const tabs = [
    { id: 'todo', label: 'Timeline', n: items.length }, { id: 'correo', label: 'Correos', n: of('correo').length }, { id: 'llamada', label: 'Llamadas', n: of('llamada').length },
    { id: 'mensaje', label: 'Mensajes', n: of('mensaje').length }, { id: 'reunion', label: 'Reuniones', n: of('reunion').length }, { id: 'documentos', label: 'Documentos', n: of('documento').length }, { id: 'tareas', label: 'Tareas' },
    ...(contracts ? [{ id: 'contratos', label: 'Contratos', n: contracts }] : []),
  ]
  return (
    <Card>
      <Tabs defaultValue="todo">
        <TabsList className="flex-wrap gap-1.5 px-4 py-3">{tabs.map((t) => <Tab key={t.id} value={t.id} className="mb-0 rounded-full border border-input px-3 py-1 text-[13px] outline-offset-2 data-[state=active]:bg-primary-soft data-[state=active]:text-primary">{t.label}{!!t.n && <span className="tnum ml-1.5 font-normal opacity-80">{t.n}</span>}</Tab>)}</TabsList>
        <div className="px-5 pb-5">
          <TabPanel value="todo"><Linea items={items} empty="Sin actividad todavía" /></TabPanel>
          <TabPanel value="correo"><Button variant="outline" size="sm" className="mb-4" onClick={onMail}><Mail size={15} aria-hidden />Escribir correo</Button><Linea items={of('correo')} empty="Sin correos todavía" /></TabPanel>
          <TabPanel value="llamada"><Button variant="outline" size="sm" className="mb-4" onClick={onCall}><Phone size={15} aria-hidden />Apuntar una llamada</Button><Linea items={of('llamada')} empty="Sin llamadas todavía" /></TabPanel>
          <TabPanel value="mensaje"><Linea items={of('mensaje')} empty="Sin mensajes todavía" /></TabPanel>
          <TabPanel value="reunion"><Linea items={of('reunion')} empty="Sin reuniones todavía" /></TabPanel>
          <TabPanel value="documentos"><Documentos org={org} /></TabPanel>
          <TabPanel value="tareas"><Tareas org={org} /></TabPanel>
          <TabPanel value="contratos"><Contratos org={org} /></TabPanel>
        </div>
      </Tabs>
    </Card>
  )
}
