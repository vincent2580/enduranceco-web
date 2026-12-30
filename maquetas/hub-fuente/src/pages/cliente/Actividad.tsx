import { Ban, CalendarDays, Check, FilePenLine, FileText, Hash, Mail, MessageCircle, Mic, NotebookPen, Phone, Upload } from 'lucide-react'
import { type ChangeEvent, useRef, useState } from 'react'
import { useAbrir } from '@/components/acciones/Acciones'
import { Lista, Rapida } from '@/components/acciones/Lista'
import { EmptyState, PersonChip, ProjectLink, SourceChip } from '@/components/shared'
import { Button, Card, Progress, Tab, TabPanel, Tabs, TabsList } from '@/components/ui'
import { hilosDe } from '@/data/correos'
import { callsOf, chatOf, docsOf, extra, notesOf, type OrgDoc, vivas } from '@/data/ficha'
import type { Contact, Org, Source } from '@/data/types'
import { toDay } from '@/data/build'
import { capital, daysFromToday, fmtDate, fmtLong, fmtMoney, fmtTime, plural } from '@/lib/format'
import { isClient, orgContracts, orgDeals } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { story } from '../clientes/extra-data'
import { FacturasDe } from '../facturacion/FacturasDe'
import { useDocumento } from '@/components/documento'
import { type AbreCorreo, Conversaciones } from './Correo'
import { NotasTab } from './Notas'
import { SlackTab } from '../proyecto/SlackTab'

type Kind = 'correo' | 'llamada' | 'mensaje' | 'reunion' | 'nota' | 'cambio' | 'documento'
const KIND: Record<Kind, { label: string; icon: typeof Mail }> = {
  correo: { label: 'Correo', icon: Mail }, llamada: { label: 'Llamada', icon: Phone }, mensaje: { label: 'Mensaje', icon: MessageCircle }, reunion: { label: 'Reunión', icon: Mic },
  nota: { label: 'Nota', icon: NotebookPen }, cambio: { label: 'Cambio', icon: FilePenLine }, documento: { label: 'Documento', icon: FileText },
}
interface Item { id: string; at: string; kind: Kind; title: string; text?: string; byId?: string; client?: string; source?: Source; slack?: boolean; antes?: string; /** Conversación de correo o documento que se abre al pulsar. */ hilo?: string; doc?: OrgDoc; /** Contrató o se perdió: sale como franja verde o roja. */ hito?: 'ganado' | 'perdido'; importe?: number }

/** Todo lo que ha pasado con el cliente, venga de donde venga. */
function useItems(org: Org, people: Contact[]): Item[] {
  const { ds } = useHub()
  const ahora = new Date().toISOString()
  const hitos = [...orgDeals(ds, org.id), ...(extra(org).fichaDeals ?? [])].flatMap((d): Item[] => (d.stage === 'ganado' || d.stage === 'perdido' ? [{ id: `hito-${d.id}`, at: d.updatedAt, kind: 'cambio', hito: d.stage, title: `${d.stage === 'ganado' ? 'Contrató' : 'Se perdió'} «${d.title}»`, text: d.stage === 'perdido' ? d.lostReason : undefined, importe: d.value }] : []))
  /** El cambio de etapa ya lo cuenta la franja. */
  const repetido = (at: string) => hitos.some((h) => Math.abs(new Date(h.at).getTime() - new Date(at).getTime()) < 2000)
  return [
    ...hitos,
    ...story(ds, org).filter((s) => s.kind !== 'cambio' || !repetido(s.at)).map((s): Item => ({ id: s.id, at: s.at, kind: s.kind === 'slack' ? 'mensaje' : s.kind, title: s.title, text: s.text, byId: s.personId, source: s.source, hilo: s.hilo, slack: s.kind === 'slack' })),
    ...people.flatMap((p) => chatOf(ds, org, people, p).msgs.map((m): Item => ({ id: m.id, at: m.at, kind: 'mensaje', title: m.byId ? `Enviado a ${p.name}` : `Recibido de ${p.name}`, text: m.file ?? m.text, byId: m.byId ?? undefined, client: m.byId ? undefined : p.name }))),
    ...callsOf(ds, org, people).map((c): Item => ({ ...c, kind: 'llamada' })),
    ...notesOf(ds, org, people).map((n): Item => ({ id: n.id, at: n.at, kind: 'nota', title: n.text, byId: n.byId, antes: n.antes })),
    ...docsOf(ds, org).map((d): Item => ({ id: d.id, at: d.at > ahora ? ahora : d.at, kind: 'documento', title: d.title, text: d.kind, byId: d.byId ?? undefined, doc: d })),
  ].map((x) => ({ ...x, at: new Date(x.at).toISOString() })).sort((a, b) => b.at.localeCompare(a.at))
}

/** Los correos y los documentos se abren en su ventana. */
const Titulo = ({ r, abrir }: { r: Item; abrir: (r: Item) => void }) => (r.hilo || r.doc ? <button type="button" data-abre={r.kind} onClick={() => abrir(r)} className="text-left hover:text-primary hover:underline">{r.title}</button> : <>{r.title}</>)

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

function NotaFila({ r }: { r: Item }) {
  return (
    <li data-fila-nota className="relative flex gap-3 pb-4">
      <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-nota-cabecera text-white"><NotebookPen size={15} aria-hidden /></span>
      <div className="min-w-0 flex-1 rounded-lg border border-nota-linea bg-nota px-3 py-2 text-nota-tinta">
        <p className="flex flex-wrap items-center gap-x-2.5 text-[13px] text-nota-suave"><time dateTime={r.at} className="tnum">{fmtTime(r.at)}</time><span className="font-medium">{r.antes ? 'Nota cambiada' : 'Nota'}</span><PersonChip id={r.byId!} size={16} /></p>
        <p className="text-sm break-words whitespace-pre-wrap">{r.title}</p>
        {r.antes && <p className="mt-1.5 border-t border-dashed border-nota-linea pt-1.5 text-[13px] break-words text-nota-suave">Antes decía: «{r.antes}»</p>}
      </div>
    </li>
  )
}

/** Lo mismo en una tabla, para leerlo de corrido. */
function EnLista({ items, empty, abrir }: { items: Item[]; empty: string; abrir: (r: Item) => void }) {
  const [all, setAll] = useState(false)
  if (!items.length) return <EmptyState title={empty} />
  return (
    <>
      <table className="w-full text-sm" data-lista>
        <thead className="text-left text-[13px] text-muted-foreground"><tr className="border-b [&_th]:py-2 [&_th]:font-medium"><th scope="col">Fecha</th><th scope="col">Tipo</th><th scope="col">Qué</th></tr></thead>
        <tbody className="divide-y">
          {(all ? items : items.slice(0, 20)).map((r) => (
            <tr key={r.id} className={cn('align-top [&_td]:py-2 [&_td]:pr-3 [&_td:first-child]:pl-1', r.kind === 'nota' && 'bg-nota text-nota-tinta', r.hito === 'ganado' && 'bg-ok-soft font-medium text-ok', r.hito === 'perdido' && 'bg-bad-soft font-medium text-bad')}>
              <td className="tnum whitespace-nowrap">{fmtDate(r.at)}</td><td className="whitespace-nowrap">{r.slack ? 'Slack' : KIND[r.kind].label}</td><td className="break-words">{r.kind === 'mensaje' && r.text ? `«${r.text}»` : <Titulo r={r} abrir={abrir} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length > 20 && <Button variant="outline" size="sm" className="mt-3" onClick={() => setAll(!all)}>{all ? 'Ver menos' : `Ver todo (${items.length})`}</Button>}
    </>
  )
}

function Linea({ items, empty, abrir }: { items: Item[]; empty: string; abrir: (r: Item) => void }) {
  const [all, setAll] = useState(false)
  // Las franjas y las notas se ven siempre, aunque sean antiguas.
  const rows = items.filter((r, i) => all || i < 12 || r.hito || r.kind === 'nota')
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
              if (r.kind === 'nota') return <NotaFila key={r.id} r={r} />
              const Icon = r.slack ? Hash : KIND[r.kind].icon
              return (
                <li key={r.id} className="relative flex gap-3 pb-4">
                  <span aria-hidden className="absolute top-8 bottom-0 left-4 w-px bg-border" />
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><Icon size={15} aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px] text-muted-foreground"><time dateTime={r.at} className="tnum">{fmtTime(r.at)}</time><span className="font-medium text-primary">{r.slack ? 'Slack' : KIND[r.kind].label}</span>{r.byId && <PersonChip id={r.byId} size={16} />}</p>
                    <p className={r.kind === 'mensaje' && !r.slack ? 'text-[13px] text-soft' : 'text-sm font-medium break-words'}><Titulo r={r} abrir={abrir} /></p>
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
  const docs = docsOf(ds, org), ver = useDocumento()
  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    const at = new Date().toISOString()
    actions.updateRecord('org', org.id, { fichaDocs: [...(extra(org).fichaDocs ?? []), { id: `doc-${at}`, at, byId: me.id, title: f.name, kind: `${Math.max(1, Math.round(f.size / 1024))} KB`, url: URL.createObjectURL(f), mime: f.type }] }, 'Documento añadido (simulado)')
  }
  return (
    <>
      <Button variant="outline" size="sm" className="mb-2" onClick={() => file.current!.click()}><Upload size={15} aria-hidden />Añadir documento</Button>
      <input ref={file} type="file" onChange={upload} className="hidden" aria-label="Añadir documento" />
      {!docs.length && <EmptyState title="Sin documentos todavía" />}
      <ul className="divide-y">
        {docs.map((d) => (
          <li key={d.id}><button type="button" data-doc onClick={() => ver({ ...d, orgId: org.id })} title="Ver el documento" className="flex w-full items-center gap-3 py-3 text-left text-sm hover:text-primary">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary"><FileText size={17} aria-hidden /></span>
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{d.title}</span><span className="block truncate text-[13px] text-muted-foreground">{capital(d.kind)}</span></span>
            <span className="tnum shrink-0 text-[13px] text-muted-foreground">{fmtDate(d.at)}</span>
          </button></li>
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

type Filtro = 'todo' | Kind
const FILTROS: { id: Filtro; label: string; test: (i: Item) => boolean }[] = [
  { id: 'todo', label: 'Todo', test: () => true },
  { id: 'correo', label: 'Correos', test: (i) => i.kind === 'correo' },
  { id: 'llamada', label: 'Llamadas', test: (i) => i.kind === 'llamada' },
  { id: 'mensaje', label: 'Mensajes', test: (i) => i.kind === 'mensaje' },
  { id: 'reunion', label: 'Reuniones', test: (i) => i.kind === 'reunion' },
  { id: 'nota', label: 'Notas', test: (i) => i.kind === 'nota' },
  { id: 'cambio', label: 'Cambios', test: (i) => i.kind === 'cambio' },
]

/** Lo que ha pasado, con filtros y en dos vistas. */
function Historia({ org, items, onMail, onCall }: { org: Org; items: Item[]; onMail: AbreCorreo; onCall: () => void }) {
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const [vista, setVista] = useState<'dias' | 'lista'>('dias')
  const rows = items.filter(FILTROS.find((f) => f.id === filtro)!.test)
  const nota = () => { const el = document.getElementById('nota-nueva'); el?.scrollIntoView({ block: 'center' }); el?.focus() }
  const ver = useDocumento(), correos = hilosDe(useHub().ds, org).reduce((n, h) => n + h.msgs.length, 0)
  const abrir = (r: Item) => (r.doc ? ver({ ...r.doc, orgId: org.id }) : onMail(r.hilo))
  const vacio = filtro === 'todo' ? 'Sin actividad todavía' : 'Nada de esto todavía'
  return (
    <>
      <div role="group" aria-label="Filtrar la actividad" className="flex flex-wrap gap-1.5">
        {FILTROS.map((f) => { const n = f.id === 'correo' ? correos : items.filter(f.test).length; return <button key={f.id} type="button" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)} className={cn('h-8 rounded-full border px-3 text-[13px] max-lg:h-10', filtro === f.id ? 'border-transparent bg-primary font-medium text-primary-foreground' : 'border-transparent bg-boton text-soft hover:bg-boton-hover')}>{f.label}{!!n && <span className="tnum ml-1.5 opacity-80">{n}</span>}</button> })}
      </div>
      <div className="mt-3 mb-5 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={nota}><NotebookPen size={14} aria-hidden />Nota</Button>
        <Button variant="outline" size="sm" onClick={() => onMail()}><Mail size={14} aria-hidden />Correo</Button>
        <Button variant="outline" size="sm" onClick={onCall}><Phone size={14} aria-hidden />Llamada</Button>
        <div role="group" aria-label="Vista" className={cn('ml-auto inline-flex rounded-lg bg-boton p-[3px]', filtro === 'correo' && 'hidden')}>
          {(['dias', 'lista'] as const).map((v) => <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className={cn('h-7 rounded-md px-2.5 text-[13px] font-medium max-lg:h-9', vista === v ? 'bg-card text-primary shadow-sm' : 'text-soft')}>{v === 'dias' ? 'Por días' : 'Lista'}</button>)}
        </div>
      </div>
      {filtro === 'correo' ? <Conversaciones org={org} onOpen={onMail} onNew={() => onMail()} /> : vista === 'dias' ? <Linea key={filtro} items={rows} empty={vacio} abrir={abrir} /> : <EnLista key={filtro} items={rows} empty={vacio} abrir={abrir} />}
    </>
  )
}

/** El centro de la ficha: se elige un apartado arriba y cambia lo de abajo. */
export function Actividad({ org, people, onMail, onCall, tab, onTab }: { org: Org; people: Contact[]; onMail: AbreCorreo; onCall: () => void; tab: string; onTab: (t: string) => void }) {
  const { ds, modules } = useHub()
  const client = isClient(ds, org.id), facturas = client && modules.facturacion
  const items = useItems(org, people)
  const contracts = orgContracts(ds, org.id).length
  const pending = useAcciones().items.filter((i) => i.orgId === org.id && !i.done).length
  const tabs = [
    { id: 'actividad', label: 'Actividad', n: 0 },
    { id: 'tareas', label: 'Tareas', n: pending },
    { id: 'documentos', label: 'Documentos', n: docsOf(ds, org).length },
    ...(facturas ? [{ id: 'facturas', label: 'Facturas', n: ds.invoices.filter((f) => f.orgId === org.id).length }] : contracts ? [{ id: 'facturas', label: 'Contratos', n: contracts }] : []),
    ...(client && modules.slack ? [{ id: 'slack', label: 'Slack', n: 0 }] : []),
    { id: 'notas', label: 'Notas', n: vivas(notesOf(ds, org, people)).length },
  ]
  return (
    <Card>
      <Tabs value={tab} onValueChange={onTab}>
        <TabsList aria-label="Apartados del cliente" className="px-2 pt-1 xl:max-[1659px]:gap-0">{tabs.map((t) => <Tab key={t.id} value={t.id} className="lg:px-1.5 xl:max-[1659px]:text-[13px] min-[1660px]:px-2.5">{t.label}{!!t.n && <span className="tnum ml-1.5 rounded-full bg-muted lg:max-[1659px]:hidden px-1.5 text-xs leading-[18px] font-medium text-soft">{t.n}</span>}</Tab>)}</TabsList>
        <div className="px-5 pb-5">
          <TabPanel value="actividad"><Historia org={org} items={items} onMail={onMail} onCall={onCall} /></TabPanel>
          <TabPanel value="tareas"><Tareas org={org} /></TabPanel>
          <TabPanel value="documentos"><Documentos org={org} /></TabPanel>
          <TabPanel value="facturas">
            {contracts > 0 && <section aria-label="Contratos" className={facturas ? 'mb-5 border-b pb-2' : undefined}><h3 className="font-sans text-[13px] font-semibold tracking-normal">{contracts > 1 ? 'Contratos' : 'Contrato'}</h3><Contratos org={org} /></section>}
            {facturas && <FacturasDe orgId={org.id} />}
          </TabPanel>
          {client && <TabPanel value="slack"><SlackDe org={org} /></TabPanel>}
          <TabPanel value="notas"><NotasTab org={org} people={people} /></TabPanel>
        </div>
      </Tabs>
    </Card>
  )
}
