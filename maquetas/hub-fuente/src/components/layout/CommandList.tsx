import * as DialogP from '@radix-ui/react-dialog'
import { Building2, FolderKanban, Search } from 'lucide-react'
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { cn } from '@/lib/utils'
import { KINDS, useAcciones } from '@/state/acciones'
import { useHub } from '@/state/hub'
import { KIND_ICON, useAbrir } from '../acciones/Acciones'
import { navEntries } from './nav'

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** Cmd/Ctrl-K: pantallas, proyectos, clientes, tareas y acciones. */
export function CommandList({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { ds, me, skin, modules } = useHub()
  const go = useNavigate()
  const { items } = useAcciones()
  const { abrir } = useAbrir()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  const all = useMemo(
    () => [
      ...navEntries(skin).filter((e) => !e.module || modules[e.module]).map((e) => ({ to: e.to, label: e.label, kind: 'Pantalla', icon: e.icon })),
      ...ds.projects.map((p) => ({ to: `/proyectos/${p.id}`, label: p.name, kind: 'Proyecto', icon: FolderKanban })),
      ...(modules.clientes ? ds.orgs.map((o) => ({ to: `/clientes/${o.id}`, label: o.name, kind: 'Cliente', icon: Building2 })) : []),
      ...items.filter((i) => !i.done && !(i.private && !i.who.includes(me.id))).map((i) => ({ to: `#${i.id}`, label: i.title, kind: KINDS[i.kind], icon: KIND_ICON[i.kind] })),
    ],
    [ds, skin, modules, items],
  )
  const hits = q.trim() ? all.filter((x) => plain(`${x.label} ${x.kind}`).includes(plain(q.trim()))).slice(0, 12) : all.filter((x) => x.kind === 'Pantalla')

  useEffect(() => {
    if (open) setQ('')
  }, [open])
  useEffect(() => setAt(0), [q])
  useEffect(() => {
    list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' })
  }, [at])

  const pick = (to: string) => {
    onOpenChange(false)
    if (to.startsWith('#')) abrir(to.slice(1))
    else go(to)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((a) => Math.min(a + 1, hits.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt((a) => Math.max(a - 1, 0)) }
    if (e.key === 'Enter' && hits[at]) { e.preventDefault(); pick(hits[at].to) }
  }

  return (
    <DialogP.Root open={open} onOpenChange={onOpenChange}>
      <DialogP.Portal>
        <DialogP.Overlay className="fixed inset-0 z-[60] bg-[rgb(14_26_51/0.52)] backdrop-blur-[3px]" />
        <DialogP.Content aria-describedby={undefined} className="animate-rise fixed inset-x-3 top-[10vh] z-[61] overflow-hidden rounded-2xl bg-card shadow-xl sm:inset-x-auto sm:left-1/2 sm:w-[34rem] sm:-translate-x-1/2">
          <DialogP.Title className="sr-only">Buscar</DialogP.Title>
          <div className="flex items-center gap-3 border-b px-4">
            <Search size={17} className="shrink-0 text-muted-foreground" aria-hidden />
            <input
              autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Pantalla, cliente, proyecto o tarea"
              role="combobox" aria-expanded aria-controls="cmd-lista" aria-activedescendant={hits[at] ? `cmd-${at}` : undefined} aria-label="Buscar"
              className="h-13 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
          </div>
          <ul ref={list} id="cmd-lista" role="listbox" aria-label="Resultados" className="max-h-[55vh] overflow-y-auto p-1.5">
            {hits.map((h, i) => (
              <li key={h.to} id={`cmd-${i}`} role="option" aria-selected={i === at} onMouseMove={() => setAt(i)} onClick={() => pick(h.to)} className={cn('flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm', i === at && 'bg-muted')}>
                <h.icon size={16} className="shrink-0 text-primary" aria-hidden />
                <span className="flex-1 truncate font-medium">{h.label}</span>
                <span className="text-xs text-muted-foreground">{h.kind}</span>
              </li>
            ))}
            {hits.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Sin resultados para «{q}»</li>}
          </ul>
        </DialogP.Content>
      </DialogP.Portal>
    </DialogP.Root>
  )
}
