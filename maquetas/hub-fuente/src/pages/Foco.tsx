import { BellOff, Check, Info, Pause, Play, RotateCcw, SkipForward, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from '@/components/toast'
import { Button } from '@/components/ui'
import { fmtMinutes, plural } from '@/lib/format'
import { focusTasks, myChannels, projectOf, taskOf, unreadCount } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

const ROUND = 25 * 60

/** Cuenta atrás de 25 minutos. Usa la hora real, así no se retrasa si la pestaña queda atrás. */
function useTimer(onEnd: () => void) {
  const [left, setLeft] = useState(ROUND)
  const [running, setRunning] = useState(false)
  const endAt = useRef(0)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    const tick = () => {
      const s = Math.max(0, Math.round((endAt.current - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        setRunning(false)
        end.current()
      }
    }
    const t = setInterval(tick, 250)
    return () => clearInterval(t)
  }, [running])
  return {
    left, running,
    toggle: () => {
      if (!running) endAt.current = Date.now() + (left || ROUND) * 1000
      setRunning(!running)
    },
    reset: () => {
      setRunning(false)
      setLeft(ROUND)
    },
  }
}

function Ring({ left }: { left: number }) {
  const r = 88
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 200 200" className="size-44 sm:size-52" aria-hidden>
      <circle cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="6" className="text-white/12" />
      <circle cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" className="text-signal" strokeDasharray={c} strokeDashoffset={c * (1 - left / ROUND)} transform="rotate(-90 100 100)" />
    </svg>
  )
}

/** Modo foco: una tarea, sin menú ni avisos. */
export default function Foco() {
  const { ds, me, readAt, modules, actions } = useHub()
  const go = useNavigate()
  const [params, setParams] = useSearchParams()
  const queue = focusTasks(ds, me.id)
  const asked = taskOf(ds, params.get('tarea'))
  const task = asked ?? queue.find((t) => t.status !== 'done') ?? queue[0]
  const next = queue.find((t) => t.status !== 'done' && t.id !== task?.id)
  const timer = useTimer(() => toast('25 minutos completados', { detail: 'Buen momento para un descanso de 5 minutos.' }))
  const waiting = modules.slack ? myChannels(ds, me.id).reduce((n, c) => n + unreadCount(ds, c.id, me.id, readAt), 0) : 0
  const exit = () => go('/hoy')
  const open = (id: string) => {
    timer.reset()
    setParams({ tarea: id }, { replace: true })
  }

  const mm = String(Math.floor(timer.left / 60)).padStart(2, '0')
  const ss = String(timer.left % 60).padStart(2, '0')
  const done = task?.status === 'done'
  const stepsDone = task?.checklist.filter((c) => c.done).length ?? 0

  return (
    <div className="on-dark flex min-h-dvh flex-col bg-sidebar text-sidebar-foreground">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-4 sm:px-8">
        {modules.slack && (
          <span className="inline-flex items-center gap-2 rounded-full bg-sidebar-raised px-3 py-1.5 text-[13px]">
            <BellOff size={14} className="text-signal" aria-hidden />
            Slack en silencio
            {waiting > 0 && <span className="text-sidebar-muted max-sm:hidden">{plural(waiting, 'mensaje guardado', 'mensajes guardados')}</span>}
          </span>
        )}
        <span className="inline-flex items-center gap-1.5 text-xs text-sidebar-muted max-sm:order-last max-sm:basis-full"><Info size={12} aria-hidden />Datos de demostración</span>
        <Button variant="dark" size="sm" className="ml-auto" onClick={exit}><X size={15} aria-hidden />Salir</Button>
      </header>

      {!task ? (
        <main className="grid flex-1 place-items-center px-6 text-center">
          <div>
            <h1 className="text-2xl">No tienes tareas para hoy</h1>
            <Button variant="signal" className="mt-5" onClick={exit}>Volver a Hoy</Button>
          </div>
        </main>
      ) : (
        <main className="mx-auto grid w-full max-w-[calc(64rem+4rem)] flex-1 grid-cols-1 content-center items-center gap-10 px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
          <div>
            <p className="text-sm text-sidebar-muted">{projectOf(ds, task.projectId)?.name} · {task.id} · {fmtMinutes(task.estimateMin)}</p>
            <h1 className={cn('mt-2 text-3xl leading-tight sm:text-[44px]', done && 'text-sidebar-muted line-through')}>{task.title}</h1>
            {task.checklist.length > 0 && (
              <>
                <p className="tnum mt-8 mb-2 text-sm text-sidebar-muted">{stepsDone} de {task.checklist.length} pasos</p>
                <ul className="space-y-1">
                  {task.checklist.map((c, i) => (
                    <li key={c.text}>
                      <button type="button" role="checkbox" aria-checked={c.done} onClick={() => actions.toggleCheck(task.id, i)} className="flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-lg hover:bg-white/5">
                        <span className={cn('grid size-6 shrink-0 place-items-center rounded-md border-2', c.done ? 'border-signal bg-signal text-sidebar' : 'border-white/35')}>{c.done && <Check size={16} strokeWidth={3} aria-hidden />}</span>
                        <span className={c.done ? 'text-sidebar-muted line-through' : undefined}>{c.text}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {done ? (
                <Button variant="dark" size="lg" onClick={() => actions.setTaskStatus(task.id, 'doing')}>Volver a abrir</Button>
              ) : (
                <Button variant="signal" size="lg" onClick={() => actions.setTaskStatus(task.id, 'done')}><Check size={18} aria-hidden />Marcar como hecha</Button>
              )}
              {!next && done && <Button variant="signal" size="lg" onClick={exit}>Volver a Hoy</Button>}
            </div>
          </div>

          <div className="order-first flex items-center gap-6 lg:order-none lg:flex-col lg:gap-5">
            <div className="relative grid place-items-center max-sm:[&_svg]:size-32">
              <Ring left={timer.left} />
              <span role="timer" aria-label={`Quedan ${mm} minutos y ${ss} segundos`} className="tnum font-heading absolute text-3xl font-semibold sm:text-5xl">{mm}:{ss}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="dark" onClick={timer.toggle}>{timer.running ? <><Pause size={16} aria-hidden />Pausar</> : <><Play size={16} aria-hidden />{timer.left < ROUND && timer.left > 0 ? 'Seguir' : 'Empezar 25 min'}</>}</Button>
              {timer.left < ROUND && <Button variant="dark" size="icon" aria-label="Volver a 25 minutos" onClick={timer.reset}><RotateCcw size={16} /></Button>}
            </div>
          </div>
        </main>
      )}

      {next && (
        <footer className="border-t border-white/10 px-5 py-4 sm:px-8">
          <button type="button" onClick={() => open(next.id)} className="mx-auto flex w-full max-w-5xl items-center gap-3 rounded-lg text-left">
            <span className="min-w-0 flex-1"><span className="block text-[13px] text-sidebar-muted">Después</span><span className="block truncate font-medium">{next.title}</span></span>
            <span className="flex items-center gap-2 text-sm font-medium"><span className="max-sm:hidden">Pasar a esta</span><SkipForward size={17} aria-hidden /></span>
          </button>
        </footer>
      )}
    </div>
  )
}
