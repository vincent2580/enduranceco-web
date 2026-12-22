import { ChevronDown, Eye, Lock } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { PageHeader } from '@/components/shared'
import { Button } from '@/components/ui'
import { TODAY } from '@/data/build'
import { capital, fmtHours, fmtLong, fmtMoney, fmtTime, plural } from '@/lib/format'
import { directors, isPast, money, personOf, todayMeetings, weekMeetings, weekTime } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { Agenda } from './direccion/Agenda'
import { Ayudas } from './direccion/Ayudas'
import { Decisiones } from './direccion/Decisiones'
import { Dinero } from './direccion/Dinero'
import { Movido } from './direccion/Movido'
import { Proteger } from './direccion/Proteger'
import { Resumen } from './direccion/Resumen'
import { Salud } from './direccion/Salud'
import { PlanYReal, PorProyecto } from './direccion/Tiempo'
import { directorNames, isWeekend, shortName } from './direccion/util'

const TWO = 'grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start'

type PartId = 'semana' | 'dinero' | 'ayudas'

/** Parte plegada: una línea con su dato principal. Se abre aquí mismo. */
function Plegable({ id, title, fact, open, onToggle, children }: { id: PartId; title: string; fact: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section id={id} data-parte={id} aria-label={title} className="scroll-mt-32">
      <h2 className="font-sans text-base font-normal tracking-normal">
        <button type="button" aria-expanded={open} aria-controls={`${id}-dentro`} onClick={onToggle} className="flex min-h-14 w-full items-center gap-x-4 gap-y-0.5 rounded-xl border bg-card px-5 py-3 text-left shadow-card transition-colors hover:border-input max-sm:flex-wrap">
          <span className="font-heading font-semibold tracking-tight max-sm:flex-1 sm:w-48 sm:shrink-0">{title}</span>
          <span className="tnum min-w-0 text-sm text-soft max-sm:order-last max-sm:w-full sm:flex-1">{fact}</span>
          <ChevronDown size={18} className={cn('shrink-0 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden />
        </button>
      </h2>
      {open && <div id={`${id}-dentro`} className="animate-rise mt-4 mb-6">{children}</div>}
    </section>
  )
}

/**
 * La Cabina: decisiones, lo de hoy y los proyectos, siempre abiertos. La semana, el dinero y las ayudas, en una línea que se abre.
 * El dinero y las horas solo los ve dirección (en Endurance, los dos socios).
 */
export default function Direccion() {
  const { ds, me, skin, isDirector, actions } = useHub()
  const owners = directors(ds)
  const [leadId, setLeadId] = useState(owners[0].id)
  // De quién son la agenda y los huecos: la propia de quien dirige, o la de la persona elegida.
  const lead = isDirector ? me : personOf(ds, leadId)!
  const who = directorNames(ds)
  const [open, setOpen] = useState<Record<PartId, boolean>>({ semana: false, dinero: false, ayudas: !isDirector })
  const toggle = (id: PartId) => setOpen((o) => ({ ...o, [id]: !o[id] }))
  const jump = (id: PartId) => {
    setOpen((o) => ({ ...o, [id]: true }))
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
  }
  const n = ds.decisions.length
  const next = isWeekend ? undefined : todayMeetings(ds, lead.id).find((m) => m.kind !== 'foco' && !isPast(m.start))
  const meeting = isWeekend ? 'Hoy no hay reuniones.' : next ? `Tu próxima reunión es a las ${fmtTime(next.start)}: ${next.title}.` : 'Hoy no te quedan reuniones.'

  const meetings = weekMeetings(ds, lead.id).filter((m) => m.kind !== 'foco')
  const focus = weekTime(ds, lead.id).reduce((x, d) => (d.real ? { plan: x.plan + d.plan.foco, real: x.real + d.real.foco } : x), { plan: 0, real: 0 })
  const m = money(ds)
  const free = ds.help.filter((h) => h.teamCan && h.helperIds.length === 0).length
  const jumps: { id: PartId; label: string }[] = [
    { id: 'semana', label: 'Semana' },
    ...(isDirector ? [{ id: 'dinero' as const, label: 'Dinero' }] : []),
    { id: 'ayudas', label: 'Ayudas' },
  ]
  const allOpen = jumps.every((j) => open[j.id])

  return (
    <>
      <PageHeader
        eyebrow={capital(fmtLong(TODAY.toISOString()))}
        title={skin.directorLabel}
        text={isDirector ? `${n ? plural(n, 'decisión espera', 'decisiones esperan') : 'Ninguna decisión espera'} ${owners.length > 1 ? 'vuestra' : 'tu'} respuesta. ${meeting}` : undefined}
      />
      {!isDirector && (
        <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2.5 rounded-xl bg-info-soft px-4 py-3 text-sm text-info">
          <Eye size={17} className="shrink-0" aria-hidden />
          <p className="min-w-0 flex-1 basis-56">La ves como {me.name}. Las decisiones {owners.length > 1 ? 'las contestan' : 'las contesta'} {who}. Tú puedes apuntarte en "Le podemos ayudar".</p>
          <span className="flex flex-wrap gap-2">
            {owners.map((o) => <Button key={o.id} size="sm" variant="outline" onClick={() => actions.setPerson(o.id)}>Ver como {shortName(o)}</Button>)}
          </span>
        </div>
      )}
      <nav aria-label="Partes de la Cabina" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:hidden">
        {jumps.map((j) => <Button key={j.id} variant="outline" size="sm" className="h-10" onClick={() => jump(j.id)}>{j.label}</Button>)}
      </nav>
      <div className={TWO}>
        <Decisiones />
        <div className="grid min-w-0 grid-cols-1 gap-5">
          <Resumen lead={lead} />
          <Proteger lead={lead} />
        </div>
      </div>
      <section aria-labelledby="como-va" className="mt-10">
        <h2 id="como-va" className="mb-4 text-xl">Cómo va todo</h2>
        <div className={TWO}>
          <Salud />
          <Movido />
        </div>
      </section>
      <div className="mt-10 grid grid-cols-1 gap-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl">Más detalle</h2>
          <Button variant="ghost" size="sm" onClick={() => setOpen({ semana: !allOpen, dinero: !allOpen, ayudas: !allOpen })}>{allOpen ? 'Cerrar todo' : 'Abrir todo'}</Button>
        </div>
        <Plegable
          id="semana" title={isDirector ? 'Tu semana' : `La semana de ${shortName(lead)}`} open={open.semana} onToggle={() => toggle('semana')}
          fact={`${plural(meetings.length, 'reunión', 'reuniones')}, ${meetings.filter((x) => x.kind === 'cliente').length} con clientes.${isDirector ? ` Foco: ${fmtHours(focus.real)} de ${fmtHours(focus.plan)} planificadas hasta hoy.` : ''}`}
        >
          <div className="grid grid-cols-1 gap-5">
            {!isDirector && owners.length > 1 && (
              <div role="group" aria-label="De quién es la agenda" className="flex gap-2">
                {owners.map((o) => <Button key={o.id} size="sm" variant={o.id === lead.id ? 'default' : 'outline'} aria-pressed={o.id === lead.id} onClick={() => setLeadId(o.id)}>{shortName(o)}</Button>)}
              </div>
            )}
            <Agenda lead={lead} />
            {isDirector && (
              <div className={TWO}>
                <PlanYReal />
                <PorProyecto />
              </div>
            )}
          </div>
        </Plegable>
        {isDirector && (
          <Plegable id="dinero" title="Dinero" open={open.dinero} onToggle={() => toggle('dinero')} fact={`Facturado ${fmtMoney(m.invoiced)} de ${fmtMoney(m.contracted)} contratados. Importes inventados.`}>
            <Dinero />
          </Plegable>
        )}
        <Plegable id="ayudas" title="Le podemos ayudar" open={open.ayudas} onToggle={() => toggle('ayudas')} fact={`${plural(ds.help.length, 'cosa', 'cosas')}, ${free} sin nadie apuntado.`}>
          <Ayudas />
        </Plegable>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted-foreground"><Lock size={13} className="shrink-0" aria-hidden />{isDirector ? `El dinero y las horas solo los ${owners.length > 1 ? 'veis' : 've'} ${who}.` : `Dinero y horas: solo visible para ${who}.`}</p>
      </div>
    </>
  )
}
