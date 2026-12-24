/** Filas y accesos que comparten Tareas, la ficha, Clientes, Leads y Hoy. */
import { CornerDownRight, Plus } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { AvatarStack } from '@/components/shared'
import { Button, Input } from '@/components/ui'
import { toDay } from '@/data/build'
import { cn } from '@/lib/utils'
import { isLate, type Item, KINDS, newId, openDeal, useAcciones, whenText } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { Avance, KIND_ICON, Marcar, useAbrir } from './Acciones'

/** `sinCliente`: en la ficha ya se sabe de quién es. */
export function Fila({ i, sinCliente }: { i: Item; sinCliente?: boolean }) {
  const a = useAcciones()
  const { abrir } = useAbrir()
  const parent = a.parentOf(i)
  const I = KIND_ICON[i.kind]
  const sub = [i.kind === 'tarea' ? '' : KINDS[i.kind], sinCliente ? '' : a.nameOf(i.orgId) ?? (i.kind === 'tarea' ? 'Sin cliente' : ''), a.dealName(i) ?? ''].filter(Boolean).join(' · ')
  return (
    <li className="flex items-start gap-3 py-3 text-sm sm:items-center">
      <Marcar i={i} />
      {i.kind !== 'tarea' && <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary max-sm:hidden"><I size={16} aria-hidden /></span>}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <div className="min-w-0 flex-1 basis-56">
          <button type="button" onClick={() => abrir(i.id)} className={cn('block max-w-full truncate text-left font-medium hover:text-primary', i.done && 'text-muted-foreground line-through')}>{i.title}</button>
          {sub && <p className="truncate text-[13px] text-muted-foreground">{sub}</p>}
          {parent && <button type="button" onClick={() => abrir(parent.id)} className="mt-0.5 flex max-w-full items-center gap-1 text-[13px] font-medium text-primary hover:underline"><CornerDownRight size={13} className="shrink-0" aria-hidden /><span className="truncate">Para «{parent.title}», {whenText(parent).toLowerCase()}</span></button>}
        </div>
        <Avance id={i.id} />
        <span className={cn('tnum text-[13px]', isLate(i) ? 'font-medium text-bad' : 'text-muted-foreground')}>{whenText(i)}</span>
        <AvatarStack ids={i.who.slice(0, 4)} size={22} />
      </div>
    </li>
  )
}
export const Lista = ({ rows, empty, sinCliente }: { rows: Item[]; empty: string; sinCliente?: boolean }) =>
  rows.length ? <ul className="divide-y">{rows.map((i) => <Fila key={i.id} i={i} sinCliente={sinCliente} />)}</ul> : <p className="py-3 text-sm text-muted-foreground">{empty}</p>

/** Una línea y Enter: tarea para hoy. Para lo demás, el botón «+». */
export function Rapida({ orgId, label }: { orgId?: string; label: string }) {
  const { ds, me } = useHub()
  const a = useAcciones()
  const [text, setText] = useState('')
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    a.save({ id: newId(), kind: 'tarea', title: text.trim(), day: toDay(new Date()), min: 30, who: [me.id], orgId, dealId: openDeal(ds, orgId)?.id, done: false, from: 'propia' }, { meId: me.id })
    setText('')
  }
  return <form onSubmit={add} className="flex gap-2"><Input aria-label={label} placeholder={label} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" variant="soft" disabled={!text.trim()}>Añadir</Button></form>
}

/** Lo próximo con hora de una oportunidad o un lead. Si no hay nada, un botón para crearlo. */
export function Proximo({ orgId, dealId, soloSiHay, className }: { orgId: string; dealId?: string; soloSiHay?: boolean; className?: string }) {
  const i = useAcciones().next(orgId, dealId)
  const { abrir, crear } = useAbrir()
  const I = i ? KIND_ICON[i.kind] : Plus
  if (!i && soloSiHay) return null
  return (
    <button type="button" onClick={() => (i ? abrir(i.id) : crear({ kind: 'reunion', time: '10:00', orgId, dealId }))} className={cn('flex max-w-full items-center gap-1.5 text-left text-[13px] font-medium text-primary hover:underline', className)}>
      <I size={14} className="shrink-0" aria-hidden />
      <span className="truncate">{i ? <>{i.title}, <span className="tnum font-normal text-soft">{whenText(i).toLowerCase()}</span></> : 'Añadir acción'}</span>
    </button>
  )
}
