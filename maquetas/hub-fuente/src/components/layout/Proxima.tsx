import { ArrowRight, Check, ListTodo, Phone } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Button } from '@/components/ui'
import { extra, type OrgTask, taskWhen } from '@/data/ficha'
import { fmtMinutes, fmtTime } from '@/lib/format'
import { focusTasks, projectOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'
import { useTrafico } from '@/state/trafico'

interface Item { id: string; title: string; text: string; call?: boolean; go: string; goLabel: string; done: () => void }

/** Lo siguiente que toca, desde cualquier pantalla: primero lo que ya tiene hora con un cliente, después las tareas de hoy. */
export function Proxima({ dark }: { dark?: boolean }) {
  const { ds, me, modules, actions } = useHub()
  const { leads, saveLead } = useTrafico()
  const go = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }
    addEventListener('pointerdown', out)
    addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open])

  const now = Date.now()
  const due: Item[] = !modules.clientes ? [] : ds.orgs.flatMap((o) => {
    const all = extra(o).fichaTasks ?? []
    return all.filter((t) => !t.done && t.byId === me.id && (taskWhen(t)?.getTime() ?? Infinity) <= now).map((t) => ({
      id: t.id, title: t.text, text: `${o.name} · ${fmtTime(taskWhen(t)!.toISOString())}`, call: t.kind === 'llamada', go: `/clientes/${o.id}`, goLabel: 'Abrir la ficha',
      done: () => actions.updateRecord('org', o.id, { fichaTasks: all.map((x) => (x.id === t.id ? { ...x, done: true } : x)) }, 'Tarea hecha'),
    }))
  })
  if (modules.leads) for (const l of leads) {
    const all = (l.ficha?.fichaTasks ?? []) as OrgTask[]
    for (const x of all) if (!x.done && x.byId === me.id && (taskWhen(x)?.getTime() ?? Infinity) <= now) due.push({
      id: x.id, title: x.text, text: `${l.name} · ${fmtTime(taskWhen(x)!.toISOString())}`, call: x.kind === 'llamada', go: `/leads/${l.id}`, goLabel: 'Abrir la ficha',
      done: () => saveLead(l.id, { fichaTasks: all.map((y) => (y.id === x.id ? { ...y, done: true } : y)) }, 'Tarea hecha'),
    })
  }
  const items: Item[] = [...due, ...focusTasks(ds, me.id).filter((t) => t.status !== 'done').map((t) => ({
    id: t.id, title: t.title, text: `${projectOf(ds, t.projectId)?.name ?? 'Sin proyecto'} · ${fmtMinutes(t.estimateMin)}`,
    go: t.projectId ? `/proyectos/${t.projectId}` : '/hoy', goLabel: t.projectId ? 'Abrir proyecto' : 'Ver en Hoy', done: () => actions.setTaskStatus(t.id, 'done'),
  }))]
  const [first, ...rest] = items
  return (
    <div ref={box} className="relative shrink-0">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={`Próxima tarea. Quedan ${items.length}`} onClick={() => setOpen(!open)} className={cn('relative inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium', dark ? 'size-10 hover:bg-white/10' : 'h-9 bg-primary px-3 text-primary-foreground hover:bg-primary-hover')}>
        <ListTodo size={dark ? 19 : 16} aria-hidden />
        {!dark && <><span>Próxima tarea</span>{items.length > 0 && <span className="tnum rounded-full bg-white/20 px-1.5 text-xs leading-5">{items.length}</span>}</>}
        {dark && items.length > 0 && <span className="tnum absolute top-1 right-0.5 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 font-semibold text-primary-foreground">{items.length}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label="Próxima tarea" className="animate-rise absolute top-full right-0 z-[70] mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border bg-popover p-4 text-foreground shadow-lg max-lg:fixed max-lg:top-14 max-lg:right-3">
          {!first ? <p className="text-sm text-soft">Todo hecho por hoy.</p> : (
            <>
              <p className="text-[13px] text-muted-foreground">Ahora toca</p>
              <p className="mt-0.5 flex items-start gap-2 font-medium">{first.call && <Phone size={16} className="mt-1 shrink-0 text-primary" aria-hidden />}{first.title}</p>
              <p className="tnum mt-0.5 text-[13px] text-muted-foreground">{first.text}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="sm" onClick={() => { setOpen(false); go(first.go) }}>{first.goLabel}<ArrowRight size={15} aria-hidden /></Button>
                <Button size="sm" variant="outline" onClick={first.done}><Check size={15} aria-hidden />Hecha</Button>
              </div>
              {rest.length > 0 && (
                <div className="mt-4 border-t pt-3">
                  <p className="text-[13px] text-muted-foreground">Después</p>
                  <ul className="mt-1 grid gap-1">{rest.slice(0, 3).map((t) => <li key={t.id} className="truncate text-sm">{t.title}</li>)}</ul>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
