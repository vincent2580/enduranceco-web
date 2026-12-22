import { IA } from '@/nombre-asistente'
import { Bot, CalendarDays, ContactRound, Hash, ListChecks, Mail, Mic, Pause, Play, UserCheck } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { Button, Card } from '@/components/ui'
import { DATASETS } from '@/data'
import { orgOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

const SOURCES = [
  { icon: Hash, label: 'Slack' }, { icon: ListChecks, label: 'Jira' }, { icon: Mail, label: 'Correo' },
  { icon: CalendarDays, label: 'Calendario' }, { icon: Mic, label: 'Reuniones' }, { icon: ContactRound, label: 'CRM' },
]

/** Líneas entre columnas. `from` y `to` son alturas en porcentaje. */
function Wires({ from, to, on }: { from: number[]; to: number[]; on: boolean }) {
  const paths = from.length > to.length ? from.map((y) => [y, to[0]]) : to.map((y) => [from[0], y])
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="hidden h-full w-full lg:block" aria-hidden>
      {paths.map(([a, b]) => (
        <path key={`${a}-${b}`} d={`M0 ${a} C50 ${a} 50 ${b} 100 ${b}`} fill="none" vectorEffect="non-scaling-stroke" strokeWidth={on ? 2.5 : 1.5} className={cn('animate-flow transition-colors', on ? 'stroke-primary' : 'stroke-input')} />
      ))}
    </svg>
  )
}
/** En el móvil, una línea vertical entre pasos. */
const Down = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 10 28" className="mx-auto h-7 w-2.5 lg:hidden" aria-hidden><path d="M5 0V28" strokeWidth="2" className={cn('animate-flow', on ? 'stroke-primary' : 'stroke-input')} /></svg>
)

function Stage({ n, title, on, onPick, children }: { n: number; title: string; on: boolean; onPick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onPick} aria-pressed={on} className={cn('flex h-full w-full flex-col rounded-xl border bg-card p-4 text-left transition-colors', on ? 'border-primary ring-1 ring-primary' : 'hover:border-input')}>
      <span className="flex items-center gap-2 text-sm font-semibold">
        <span className={cn('tnum grid size-6 shrink-0 place-items-center rounded-full text-xs', on ? 'bg-primary text-primary-foreground' : 'bg-muted text-soft')}>{n}</span>
        {title}
      </span>
      <span className="mt-3 flex flex-1 flex-col justify-center">{children}</span>
    </button>
  )
}

/** Recorrido de un dato, con un ejemplo real de los datos de la demo. Avanza solo y se puede parar. */
export function Flujo() {
  const { skinId, skin } = useHub()
  const base = DATASETS[skinId]
  const p = base.proposals[0]
  const change = p.changes[0]
  const who = personOf(base, p.forId)!
  const org = orgOf(base, base.deals.find((d) => d.id === p.target.id)?.orgId)
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => setAt((a) => (a + 1) % 4), 4000)
    return () => clearInterval(t)
  }, [playing])
  const pick = (i: number) => {
    setPlaying(false)
    setAt(i)
  }

  const story = [
    { title: `Llega un ${p.evidence[0].source.label}`, text: `«${p.evidence[0].quote}»` },
    { title: `${IA.El} lo lee y propone un cambio`, text: `${change.label}: ${change.from} → ${change.to}. La frase del correo queda como prueba.` },
    { title: `${who.name} decide`, text: 'Acepta, corrige o rechaza. Si rechaza, el dato no cambia.' },
    { title: 'El Hub se actualiza', text: `Cambian a la vez la ficha de ${org?.name}, el total de Clientes y las cifras de la Cabina.` },
  ][at]

  const hub = [
    { who: 'Dirección', what: skin.directorLabel },
    { who: 'Cada persona', what: 'Hoy y Modo foco' },
    { who: 'El equipo', what: 'Proyectos, Equipo, Slack' },
    { who: 'Quien vende', what: 'Clientes' },
  ]
  return (
    <div data-visita="flujo">
      <div className="lg:grid lg:min-h-80 lg:grid-cols-[minmax(0,1.05fr)_3.5rem_minmax(0,1fr)_3.5rem_minmax(0,1fr)_3.5rem_minmax(0,1.25fr)]">
        <Stage n={1} title="Fuentes" on={at === 0} onPick={() => pick(0)}>
          <span className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
            {SOURCES.map((s) => (
              <span key={s.label} className="flex h-9 items-center gap-2 rounded-lg bg-muted px-2.5 text-sm"><s.icon size={15} className="shrink-0 text-primary" aria-hidden />{s.label}</span>
            ))}
          </span>
        </Stage>
        <Down on={at === 1} />
        <Wires from={[24, 38, 51, 64, 77, 90]} to={[55]} on={at === 1} />
        <Stage n={2} title={`${IA.El} lee y propone`} on={at === 1} onPick={() => pick(1)}>
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-sidebar text-signal max-lg:hidden"><Bot size={30} aria-hidden /></span>
          <span className="text-sm text-soft lg:mt-4 lg:text-center">Busca cambios y tareas sin apuntar. Siempre guarda la prueba.</span>
        </Stage>
        <Down on={at === 2} />
        <Wires from={[55]} to={[55]} on={at === 2} />
        <Stage n={3} title="Una persona aprueba" on={at === 2} onPick={() => pick(2)}>
          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary max-lg:hidden"><UserCheck size={30} aria-hidden /></span>
          <span className="text-sm text-soft lg:mt-4 lg:text-center">Aceptar, corregir o rechazar. Sin aprobación no cambia nada.</span>
        </Stage>
        <Down on={at === 3} />
        <Wires from={[55]} to={[28, 48, 67, 86]} on={at === 3} />
        <Stage n={4} title="El Hub, por persona" on={at === 3} onPick={() => pick(3)}>
          <span className="grid gap-1.5">
            {hub.map((h) => (
              <span key={h.who} className="rounded-lg bg-muted px-3 py-2">
                <span className="block text-xs text-muted-foreground">{h.who}</span>
                <span className="block text-sm font-medium">{h.what}</span>
              </span>
            ))}
          </span>
        </Stage>
      </div>

      <Card className="mt-4 flex items-start gap-4 p-5">
        <div className="min-w-0 flex-1 max-sm:min-h-28">
          <p className="text-[13px] text-muted-foreground">Ejemplo, paso {at + 1} de 4</p>
          <p className="font-heading mt-0.5 text-lg font-semibold">{story.title}</p>
          <p className="mt-1 max-w-[75ch] text-soft">{story.text}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setPlaying(!playing)}>{playing ? <><Pause size={14} aria-hidden />Pausar</> : <><Play size={14} aria-hidden />Reproducir</>}</Button>
      </Card>
    </div>
  )
}
