import { IA } from '@/nombre-asistente'
import { Ban, Bell, CalendarClock, Check, Sparkles } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { KIND_ICON, useAbrir } from '@/components/acciones/Acciones'
import { EmptyState, PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { chatOf, extra, firstName, peopleOf } from '@/data/ficha'
import type { Contract, Org } from '@/data/types'
import { daysFromToday, plural } from '@/lib/format'
import { orgContracts, orgOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { isDueNow, useAcciones, whenText } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { CorreoVentana, type Modo } from './cliente/Correo'
import { daysSince, followUp, isDue, proposalOrg } from './clientes/extra-data'
import { Actividad } from './cliente/Actividad'
import { Chat } from './cliente/Chat'
import { LlamadaDialog, PersonaDialog } from './cliente/Dialogos'
import { Datos } from './cliente/Datos'
import { DatosLead } from './cliente/DatosLead'
import { NotasArriba } from './cliente/Notas'
import { Proceso } from './cliente/Proceso'

function Aviso({ icon, children, action, tone = 'primary' }: { icon: ReactNode; children: ReactNode; action?: ReactNode; tone?: 'primary' | 'ia' }) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-2.5 text-sm', tone === 'ia' ? 'bg-ia-soft text-ia' : 'bg-primary-soft text-primary')}>
      <p className="flex min-w-0 flex-1 basis-72 items-start gap-2.5 [&_svg]:mt-0.5 [&_svg]:shrink-0">{icon}<span>{children}</span></p>
      {action}
    </div>
  )
}

/** Cliente y proyecto son la misma pantalla. Este enlace lleva a su proyecto, o a su ficha de lead si aún no es cliente. */
export default function Cliente() {
  const { id } = useParams()
  const { ds } = useHub()
  const org = orgOf(ds, id)
  const own = ds.projects.filter((p) => p.orgId === id)
  const p = own.find((x) => x.status !== 'terminado') ?? own[0]
  if (p) return <Navigate to={`/proyectos/${p.id}`} replace />
  if (org) return <Navigate to={`/leads/${org.id}`} replace />
  return (
    <>
      <PageHeader title="Ficha no encontrada" />
      <EmptyState title="Este cliente no está aquí" text="Puede ser de otra empresa. Cada empresa ve solo a sus clientes." action={<Button asChild><Link to="/proyectos">Ver los proyectos</Link></Button>} />
    </>
  )
}

type Zone = 'cliente' | 'actividad' | 'chat'
const ZONES: { id: Zone; label: string }[] = [
  { id: 'cliente', label: 'Cliente' },
  { id: 'actividad', label: 'Actividad' },
  { id: 'chat', label: 'Chat' },
]

/** Datos a la izquierda, notas y actividad en el centro, chat a la derecha. En el móvil, una zona cada vez. */
export function Ficha({ org }: { org: Org }) {
  const { ds, modules } = useHub()
  const people = peopleOf(ds, org)
  const { lead } = extra(org)
  const [personId, setPersonId] = useState(people[0].id)
  const [zone, setZone] = useState<Zone>('actividad')
  const [mail, setMail] = useState<{ contract?: Contract; hilo?: string; modo?: Modo; msg?: string; asistente?: boolean } | null>(null)
  const [call, setCall] = useState(false)
  const [add, setAdd] = useState(false)
  const [tab, setTab] = useState('actividad')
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
  // Lo creado para este cliente que ya ha llegado: sale como aviso entre las oportunidades y las tres columnas.
  const a = useAcciones()
  const { abrir } = useAbrir()
  const due = a.items.filter((i) => i.orgId === org.id && i.from === 'propia' && isDueNow(i))
  // La columna de datos se queda fija al bajar: arriba si cabe entera; si es más alta que la pantalla, cuando se llega a su final.
  const datos = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const d = datos.current!
    const o = new ResizeObserver(() => d.style.setProperty('--alto', `${d.offsetHeight}px`))
    o.observe(d)
    return () => o.disconnect()
  }, [])
  const callItem = a.find(callTo)
  const callPerson = callItem && (people.find((p) => callItem.title.includes(firstName(p.name))) ?? person)

  return (
    <>
      <div className="grid grid-cols-1 gap-4">
        <h1 className="text-2xl lg:sr-only">{org.name}</h1>
        <Proceso org={org} />
        {due.length > 0 && (
          <section aria-label="Avisos de tareas" className="grid gap-2">
            {due.map((t) => {
              const I = KIND_ICON[t.kind]
              return (
                <Aviso key={t.id} icon={<I size={16} aria-hidden />} action={
                  <span className="flex gap-2">
                    {t.kind === 'llamada' ? <Button size="sm" onClick={() => setCallTo(t.id)}>Apuntar la llamada</Button> : <Button size="sm" variant="outline" onClick={() => abrir(t.id)}>Abrir</Button>}
                    <Button size="sm" variant="outline" onClick={() => a.toggle(t)}><Check size={14} aria-hidden />Hecha</Button>
                  </span>
                }>
                  <strong className="font-semibold">{t.title}.</strong> <span className="tnum">{whenText(t)}</span>
                </Aviso>
              )
            })}
          </section>
        )}
        <div role="group" aria-label="Zona de la ficha" className="grid grid-cols-3 gap-1 rounded-xl border bg-card p-1 lg:hidden">
          {ZONES.map((z) => <button key={z.id} type="button" aria-pressed={zone === z.id} onClick={() => setZone(z.id)} className={cn('h-10 rounded-lg text-sm font-medium', zone === z.id ? 'bg-primary text-primary-foreground' : 'text-soft')}>{lead && z.id === 'cliente' ? 'Datos' : z.label}{z.id === 'chat' && waiting.size > 0 && <span className="tnum"> · {waiting.size}</span>}</button>)}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start xl:grid-cols-[16.5rem_minmax(0,1fr)_300px] min-[1366px]:grid-cols-[16.5rem_minmax(0,1fr)_340px] min-[1440px]:grid-cols-[16.5rem_minmax(0,1fr)_clamp(340px,35vw-108px,430px)] 2xl:grid-cols-[17.5rem_minmax(0,1fr)_clamp(340px,35vw-108px,430px)]">
          <div ref={datos} className={cn('min-w-0 xl:sticky xl:top-[min(5rem,calc(100dvh-var(--alto,0px)-1rem))]', show('cliente'))}>{lead ? <DatosLead org={org} lead={lead} /> : <Datos org={org} people={people} personId={person.id} waiting={waiting} onPick={pick} onAdd={() => setAdd(true)} />}</div>
          <div className={cn('grid min-w-0 grid-cols-1 gap-4 max-xl:lg:col-start-1', show('actividad'))}>
            {lead && !lead.consent && <Aviso icon={<Ban size={16} aria-hidden />}><strong className="font-semibold">No ha dado permiso para recibir ofertas.</strong> Contéstale si escribe, pero no le mandes publicidad.</Aviso>}
            {isDue(org) && (
              <Aviso icon={<Bell size={16} aria-hidden />} action={<Button size="sm" variant="outline" className="bg-card hover:bg-card/70" onClick={() => setMail({ asistente: true })}>Ver correo {IA.del}</Button>}>
                <strong className="font-semibold">Toca hablar con {firstName(people[0].name)}.</strong> El último contacto fue hace {plural(daysSince(org), 'día')} y lo acordado es cada {org.contactEveryDays}.
              </Aviso>
            )}
            {ending && (
              <Aviso icon={<CalendarClock size={16} aria-hidden />} action={<Button size="sm" variant="outline" className="bg-card hover:bg-card/70" onClick={() => setMail({ contract: ending, asistente: true })}>Ver correo {IA.del}</Button>}>
                <strong className="font-semibold">El contrato acaba en {plural(daysFromToday(ending.end), 'día')}.</strong> {followUp(ds, ending).text}
              </Aviso>
            )}
            {proposals.length > 0 && (
              <Aviso tone="ia" icon={<Sparkles size={16} aria-hidden />} action={<Button size="sm" variant="outline" className="bg-card hover:bg-card/70" asChild><Link to={`/asistente?propuesta=${proposals[0].id}`}>Revisar</Link></Button>}>
                <strong className="font-semibold">{IA.El} propone {plural(proposals.length, 'cambio')}.</strong> {proposals[0].title}
              </Aviso>
            )}
            <NotasArriba org={org} people={people} />
            <Actividad org={org} people={people} onMail={(hilo, modo, msg) => setMail({ hilo, modo, msg })} tab={tab} onTab={setTab} />
          </div>
          <div className={cn('min-w-0 lg:sticky lg:top-20 max-xl:lg:col-start-2 max-xl:lg:row-span-2 max-xl:lg:row-start-1', show('chat'))}>
            <Chat org={org} people={people} person={person} onMail={() => setMail({})} onCall={() => setCall(true)} />
          </div>
        </div>
      </div>
      {mail && <CorreoVentana key={mail.hilo ?? 'nuevo'} org={org} {...mail} onClose={() => setMail(null)} />}
      {call && <LlamadaDialog org={org} person={person} onClose={() => setCall(false)} />}
      {callPerson && <LlamadaDialog org={org} person={callPerson} onSaved={() => a.toggle(callItem!)} onClose={() => setCallTo(null)} />}
      {add && <PersonaDialog org={org} onAdded={pick} onClose={() => setAdd(false)} />}
    </>
  )
}
