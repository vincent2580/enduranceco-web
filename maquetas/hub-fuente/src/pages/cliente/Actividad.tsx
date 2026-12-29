import { Ban, CalendarDays, Check, FilePenLine, FileText, Hash, Mail, MessageCircle, Mic, NotebookPen, Phone, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { useAbrir } from '@/components/acciones/Acciones'
import { Lista, Rapida } from '@/components/acciones/Lista'
import { EmptyState, PersonChip, ProjectLink, SourceChip } from '@/components/shared'
import { Button, Card, Progress, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { callsOf, chatOf, docsOf, extra, notesOf } from '@/data/ficha'
import type { Contact, Org, Source } from '@/data/types'
import { toDay } from '@/data/build'
import { capital, daysFromToday, fmtDate, fmtLong, fmtMoney, fmtTime, plural } from '@/lib/format'
import { isClient, orgContracts, orgDeals } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { story } from '../clientes/extra-data'
import { FacturasDe } from '../facturacion/FacturasDe'
import { SlackTab } from '../proyecto/SlackTab'

type Kind = 'correo' | 'llamada' | 'mensaje' | 'reunion' | 'nota' | 'cambio' | 'documento'
const KIND: Record<Kind, { label: string; icon: typeof Mail }> = {
  correo: { label: 'Correo', icon: Mail }, llamada: { label: 'Llamada', icon: Phone }, mensaje: { label: 'Mensaje', icon: MessageCircle }, reunion: { label: 'Reunión', icon: Mic },
  nota: { label: 'Nota', icon: NotebookPen }, cambio: { label: 'Cambio', icon: FilePenLine }, documento: { label: 'Documento', icon: FileText },
}
interface Item { id: string; at: string; kind: Kind; title: string; text?: string; byId?: string; client?: string; source?: Source; slack?: boolean; /** Contrató o se perdió: sale como franja verde o roja. */ hito?: 'ganado' | 'perdido'; importe?: number }

/** Todo lo que ha pasado con el cliente, venga de donde venga. */
function useItems(org: Org, people: Contact[]): Item[] {
  const { ds } = useHub()
  const ahora = new Date().toISOString()
  const hitos = [...orgDeals(ds, org.id), ...(extra(org).fichaDeals ?? [])].flatMap((d): Item[] => (d.stage === 'ganado' || d.stage === 'perdido' ? [{ id: `hito-${d.id}`, at: d.updatedAt, kind: 'cambio', hito: d.stage, title: `${d.stage === 'ganado' ? 'Contrató' : 'Se perdió'} «${d.title}»`, text: d.stage === 'perdido' ? d.lostReason : undefined, importe: d.value }] : []))
  /** El cambio de etapa ya lo cuenta la franja. */
  const repetido = (at: string) => hitos.some((h) => Math.abs(new Date(h.at).getTime() - new Date(at).getTime()) < 2000)
  return [
    ...hitos,
    ...story(ds, org).filter((s) => s.kind !== 'cambio' || !repetido(s.at)).map((s): Item => ({ id: s.id, at: s.at, kind: s.kind === 'slack' ? 'mensaje' : s.kind, title: s.title, text: s.text, byId: s.personId, source: s.source, slack: s.kind === 'slack' })),
    ...people.flatMap((p) => chatOf(ds, org, people, p).msgs.map((m): Item => ({ id: m.id, at: m.at, kind: 'mensaje', title: m.byId ? `Enviado a ${p.name}` : `Recibido de ${p.name}`, text: m.file ?? m.text, byId: m.byId ?? undefined, client: m.byId ? undefined : p.name }))),
    ...callsOf(ds, org, people).map((c): Item => ({ ...c, kind: 'llamada' })),
    ...notesOf(ds, org, people).map((n): Item => ({ id: n.id, at: n.at, kind: 'nota', title: n.text, byId: n.byId })),
    ...docsOf(ds, org).map((d): Item => ({ id: d.id, at: d.at > ahora ? ahora : d.at, kind: 'documento', title: d.title, text: d.kind, byId: d.byId ?? undefined })),
  ].map((x) => ({ ...x, at: new Date(x.at).toISOString() })).sort((a, b) => b.at.localeCompare(a.at))
}

function Franja({ r }: { r: Item }) {
  const ok = r.hito === 'ganado', Icon = ok ? Check : Ban
  return (
    <li data-hito={r.hito} className={cn('relative -mx-5 mb-4 flex items-center gap-3 border-l-4 py-2.5 pr-5 pl-4', ok ? 'border-ok bg-ok-soft text-ok' : 'border-bad bg-bad-soft text-bad')}>
      <span className={cn('grid size-8 shrink-0 place-items-center rounded-full text-white', ok ? 'bg-ok' : 'bg-bad')}><Icon size={16} strokeWidth={2.5} aria-hidden /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm font-semibold break-words">{r.title}</span>{r.text && <span className="block text-[13px]">{r.text}</span>}</span>
      {!!r.importe && <span className="tnum shrink-0 text-sm font-semibold">{fmtMoney(r.importe)}</span>}
    </li>
  )
}

function Linea({ items, empty }: { items: Item[]; empty: string }) {
  const [all, setAll] = useState(false)
  // Las franjas se ven siempre, aunque sean antiguas.
  const rows = items.filter((r, i) => all || i < 12 || r.hito)
  const days = [...new Set(rows.map((r) => toDay(new Date(r.at))))]
  if (!items.length) return <EmptyState title={empty} />
  return (
    <>
      {days.map((d) => (
        <section key={d} className="mb-1">
          <h3 className="mb-3 font-sans text-[13px] font-semibold tracking-normal">{capital(fmtLong(d))}</h3>
          <ol>
            {rows.filter((r) => toDay(new Date(r.at)) === d).map((r) => {
              if (r.hito) return <Franja key={r.id} r={r} />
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

/** Todo lo pendiente con este cliente o lead, y debajo lo hecho. */
function Tareas({ org }: { org: Org }) {
  const { crear } = useAbrir()
  const all = useAcciones().items.filter((i) => i.orgId === org.id)
  const done = all.filter((i) => i.done)
  return (
    <>
      <div className="flex flex-wrap gap-2"><div className="min-w-0 flex-1 basis-64"><Rapida orgId={org.id} label="Añadir una tarea para hoy" /></div><Button variant="outline" onClick={() => crear({ orgId: org.id, kind: 'reunion', time: '10:00' })}><CalendarDays size={15} aria-hidden />Añadir acción</Button></div>
      <div className="mt-2"><Lista sinCliente rows={all.filter((i) => !i.done)} empty="Nada pendiente." /></div>
      {done.length > 0 && <details className="mt-1 border-t pt-3"><summary className="cursor-pointer text-sm font-medium text-soft">Hechas ({done.length})</summary><Lista sinCliente rows={done} empty="" /></details>}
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

/** Los canales de los proyectos del cliente. */
function SlackDe({ org }: { org: Org }) {
  const own = useHub().ds.projects.filter((p) => p.orgId === org.id), con = own.filter((p) => p.channelId)
  return <div className="grid grid-cols-1 gap-6">{(con.length ? con : own.slice(0, 1)).map((p) => <SlackTab key={p.id} p={p} />)}</div>
}

export function Actividad({ org, people, onMail, onCall, tab, onTab }: { org: Org; people: Contact[]; onMail: () => void; onCall: () => void; tab: string; onTab: (t: string) => void }) {
  const { ds, modules } = useHub()
  const client = isClient(ds, org.id)
  const items = useItems(org, people)
  const of = (k: Kind) => items.filter((i) => i.kind === k)
  const contracts = orgContracts(ds, org.id).length
  const pending = useAcciones().items.filter((i) => i.orgId === org.id && !i.done).length
  const tabs = [
    { id: 'todo', label: 'Timeline', n: items.length }, { id: 'correo', label: 'Correos', n: of('correo').length }, { id: 'llamada', label: 'Llamadas', n: of('llamada').length },
    { id: 'mensaje', label: 'Mensajes', n: of('mensaje').length }, ...(client && modules.slack ? [{ id: 'slack', label: 'Slack', n: 0 }] : []), { id: 'reunion', label: 'Reuniones', n: of('reunion').length }, { id: 'documentos', label: 'Documentos', n: of('documento').length }, { id: 'tareas', label: 'Tareas', n: pending },
    ...(client && modules.facturacion ? [{ id: 'facturas', label: 'Facturas', n: ds.invoices.filter((f) => f.orgId === org.id).length }] : []),
    ...(contracts ? [{ id: 'contratos', label: 'Contratos', n: contracts }] : []),
  ]
  return (
    <Card>
      <Tabs value={tab} onValueChange={onTab}>
        <TabsList className="flex-wrap gap-1.5 px-4 py-3">{tabs.map((t) => <Tab key={t.id} value={t.id} className="mb-0 rounded-full border border-input px-3 py-1 text-[13px] outline-offset-2 data-[state=active]:bg-primary-soft data-[state=active]:text-primary">{t.label}{!!t.n && <span className="tnum ml-1.5 font-normal opacity-80">{t.n}</span>}</Tab>)}</TabsList>
        <div className="px-5 pb-5">
          <TabPanel value="todo"><Linea items={items} empty="Sin actividad todavía" /></TabPanel>
          <TabPanel value="correo"><Button variant="outline" size="sm" className="mb-4" onClick={onMail}><Mail size={15} aria-hidden />Escribir correo</Button><Linea items={of('correo')} empty="Sin correos todavía" /></TabPanel>
          <TabPanel value="llamada"><Button variant="outline" size="sm" className="mb-4" onClick={onCall}><Phone size={15} aria-hidden />Apuntar una llamada</Button><Linea items={of('llamada')} empty="Sin llamadas todavía" /></TabPanel>
          <TabPanel value="mensaje"><Linea items={of('mensaje')} empty="Sin mensajes todavía" /></TabPanel>
          <TabPanel value="reunion"><Linea items={of('reunion')} empty="Sin reuniones todavía" /></TabPanel>
          <TabPanel value="documentos"><Documentos org={org} /></TabPanel>
          <TabPanel value="tareas"><Tareas org={org} /></TabPanel>
          {client && <TabPanel value="slack"><SlackDe org={org} /></TabPanel>}
          {client && <TabPanel value="facturas"><FacturasDe orgId={org.id} /></TabPanel>}
          <TabPanel value="contratos"><Contratos org={org} /></TabPanel>
        </div>
      </Tabs>
    </Card>
  )
}
