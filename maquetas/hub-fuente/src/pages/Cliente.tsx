import { IA } from '@/nombre-asistente'
import { ArrowLeft, Ban, Bell, CalendarClock, Check, Sparkles } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EmptyState, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { chatOf, extra, firstName, type OrgTask, peopleOf, taskWhen } from '@/data/ficha'
import type { Contract, Org } from '@/data/types'
import { capital, daysFromToday, fmtDate, plural } from '@/lib/format'
import { orgContracts, orgOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { CorreoDialog } from './clientes/Dialogos'
import { daysSince, followUp, isDue, proposalOrg } from './clientes/extra-data'
import { Actividad, TASK_KIND } from './cliente/Actividad'
import { Chat } from './cliente/Chat'
import { LlamadaDialog, PersonaDialog } from './cliente/Dialogos'
import { Datos } from './cliente/Datos'
import { DatosLead } from './cliente/DatosLead'
import { Notas } from './cliente/Notas'
import { Proceso } from './cliente/Proceso'

function Aviso({ icon, children, action, tone = 'warn' }: { icon: ReactNode; children: ReactNode; action?: ReactNode; tone?: 'warn' | 'primary' }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-2.5 text-sm', tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-primary-soft text-primary')}>
      <p className="flex min-w-0 flex-1 basis-72 items-start gap-2.5 [&_svg]:mt-0.5 [&_svg]:shrink-0">{icon}<span>{children}</span></p>
      {action}
    </div>
  )
}

export default function Cliente() {
  const { id } = useParams()
  const { ds } = useHub()
  const org = orgOf(ds, id)
  if (!org)
    return (
      <>
        <PageHeader title="Ficha no encontrada" />
        <EmptyState title="Esta organización no está aquí" text="Puede ser de otra empresa. Cada empresa ve solo a sus clientes." action={<Button asChild><Link to="/clientes?vista=organizaciones">Ver organizaciones</Link></Button>} />
      </>
    )
  return <Ficha key={org.id} org={org} />
}

type Zone = 'cliente' | 'actividad' | 'chat'
const ZONES: { id: Zone; label: string }[] = [
  { id: 'cliente', label: 'Cliente' },
  { id: 'actividad', label: 'Actividad' },
  { id: 'chat', label: 'Chat' },
]

/** Datos a la izquierda, notas y actividad en el centro, chat a la derecha. En el móvil, una zona cada vez. */
export function Ficha({ org }: { org: Org }) {
  const { ds, modules, actions } = useHub()
  const people = peopleOf(ds, org)
  const { lead } = extra(org)
  const [personId, setPersonId] = useState(people[0].id)
  const [zone, setZone] = useState<Zone>('actividad')
  const [mail, setMail] = useState<{ contract?: Contract } | null>(null)
  const [call, setCall] = useState(false)
  const [add, setAdd] = useState(false)
  const [tab, setTab] = useState('todo')
  const [callTo, setCallTo] = useState<string | null>(null)
  const person = people.find((p) => p.id === personId) ?? people[0]
  const waiting = new Set(people.filter((p) => { const c = chatOf(ds, org, people, p); return c.reply && !c.msgs.at(-1)?.byId }).map((p) => p.id))
  const pick = (id: string) => {
    setPersonId(id)
    setZone('chat')
  }
  const ending = orgContracts(ds, org.id).find((c) => daysFromToday(c.end) >= 0 && daysFromToday(c.end) <= 60)
  const proposals = modules.asistente ? ds.proposals.filter((p) => proposalOrg(ds, p) === org.id) : []
  const show = (z: Zone) => zone !== z && 'max-lg:hidden'
  // Tareas con fecha que ya han llegado: salen como aviso entre los servicios y las tres columnas.
  const now = Date.now()
  const due = (extra(org).fichaTasks ?? []).filter((t) => !t.done && (taskWhen(t)?.getTime() ?? Infinity) <= now).sort((a, b) => taskWhen(a)!.getTime() - taskWhen(b)!.getTime())
  const done = (t: OrgTask) => actions.updateRecord('org', org.id, { fichaTasks: (extra(org).fichaTasks ?? []).map((x) => (x.id === t.id ? { ...x, done: true } : x)) }, 'Tarea hecha')
  const callPerson = people.find((p) => p.id === callTo)

  return (
    <>
      <nav aria-label="Dónde estás" className="mb-3 text-[13px] text-muted-foreground"><Link to={lead ? '/leads' : '/clientes?vista=organizaciones'} className="inline-flex items-center gap-1.5 hover:text-foreground"><ArrowLeft size={14} aria-hidden />{lead ? 'Leads' : 'Clientes'}</Link></nav>
      <div className="grid grid-cols-1 gap-4">
        <h1 className="text-2xl lg:sr-only">{org.name}</h1>
        <Proceso org={org} />
        {due.length > 0 && (
          <section aria-label="Avisos de tareas" className="grid gap-2">
            {due.map((t) => {
              const K = TASK_KIND[t.kind ?? 'tarea']
              const p = people.find((x) => x.id === t.personId)
              const today = t.day === new Date().toISOString().slice(0, 10)
              return (
                <Aviso key={t.id} tone="primary" icon={<K.icon size={16} aria-hidden />} action={
                  <span className="flex gap-2">
                    {t.kind === 'llamada' && p && <Button size="sm" onClick={() => { setPersonId(p.id); setCallTo(p.id) }}>Llamar a {firstName(p.name)}</Button>}
                    {t.kind !== 'llamada' && <Button size="sm" variant="outline" onClick={() => { setTab('tareas'); setZone('actividad') }}>Ver tarea</Button>}
                    <Button size="sm" variant="outline" onClick={() => done(t)}><Check size={14} aria-hidden />Hecha</Button>
                  </span>
                }>
                  <strong className="font-semibold">{t.kind === 'llamada' ? `Toca llamar${p ? ` a ${p.name}` : ''}.` : t.kind === 'calendario' ? 'Hoy en el calendario.' : 'Tarea para hoy.'}</strong> {t.text}{t.time && <span className="tnum"> · {today ? 'hoy' : capital(fmtDate(t.day!))}, {t.time}</span>}
                </Aviso>
              )
            })}
          </section>
        )}
        <div role="group" aria-label="Zona de la ficha" className="grid grid-cols-3 gap-1 rounded-xl border bg-card p-1 lg:hidden">
          {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className={cn('h-10 rounded-lg text-sm font-medium', zone === z.id ? 'bg-primary text-primary-foreground' : 'text-soft')}>{lead && z.id === 'cliente' ? 'Datos' : z.label}{z.id === 'chat' && waiting.size > 0 && <span className="tnum"> · {waiting.size}</span>}</button>)}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[15rem_minmax(0,1fr)_22rem] 2xl:grid-cols-[17rem_minmax(0,1fr)_26rem]">
          <div className={cn('min-w-0', show('cliente'))}>{lead ? <DatosLead org={org} lead={lead} /> : <Datos org={org} people={people} personId={person.id} waiting={waiting} onPick={pick} onAdd={() => setAdd(true)} />}</div>
          <div className={cn('grid min-w-0 grid-cols-1 gap-4 max-xl:lg:col-start-1', show('actividad'))}>
            {lead && !lead.consent && <Aviso icon={<Ban size={16} aria-hidden />}><strong className="font-semibold">No ha dado permiso para recibir ofertas.</strong> Contéstale si escribe, pero no le mandes publicidad.</Aviso>}
            {isDue(org) && (
              <Aviso icon={<Bell size={16} aria-hidden />} action={<Button size="sm" variant="outline" onClick={() => setMail({})}>Ver correo {IA.del}</Button>}>
                <strong className="font-semibold">Toca hablar con {firstName(people[0].name)}.</strong> El último contacto fue hace {plural(daysSince(org), 'día')} y lo acordado es cada {org.contactEveryDays}.
              </Aviso>
            )}
            {ending && (
              <Aviso icon={<CalendarClock size={16} aria-hidden />} action={<Button size="sm" variant="outline" onClick={() => setMail({ contract: ending })}>Ver correo {IA.del}</Button>}>
                <strong className="font-semibold">El contrato acaba en {plural(daysFromToday(ending.end), 'día')}.</strong> {followUp(ds, ending).text}
              </Aviso>
            )}
            {proposals.length > 0 && (
              <Aviso tone="primary" icon={<Sparkles size={16} aria-hidden />} action={<Button size="sm" variant="outline" asChild><Link to={`/asistente?propuesta=${proposals[0].id}`}>Revisar</Link></Button>}>
                <strong className="font-semibold">{IA.El} propone {plural(proposals.length, 'cambio')}.</strong> {proposals[0].title}
              </Aviso>
            )}
            <Notas org={org} people={people} />
            <Actividad org={org} people={people} onMail={() => setMail({})} onCall={() => setCall(true)} tab={tab} onTab={setTab} />
          </div>
          <div className={cn('min-w-0 lg:sticky lg:top-[4.5rem] max-xl:lg:col-start-2 max-xl:lg:row-span-2 max-xl:lg:row-start-1', show('chat'))}>
            <Chat org={org} people={people} person={person} onMail={() => setMail({})} onCall={() => setCall(true)} />
          </div>
        </div>
      </div>
      {mail && <CorreoDialog org={org} contract={mail.contract} onClose={() => setMail(null)} />}
      {call && <LlamadaDialog org={org} person={person} onClose={() => setCall(false)} />}
      {callPerson && <LlamadaDialog org={org} person={callPerson} onSaved={() => { const t = due.find((x) => x.personId === callPerson.id && x.kind === 'llamada'); if (t) done(t) }} onClose={() => setCallTo(null)} />}
      {add && <PersonaDialog org={org} onAdded={pick} onClose={() => setAdd(false)} />}
    </>
  )
}
