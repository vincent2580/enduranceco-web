/** Quién lleva un lead, un cliente o un proyecto: se ve y se cambia en el mismo sitio. Una o varias personas. */
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { AvatarStack, Avatar } from '@/components/shared'
import { Button } from '@/components/ui'
import { personOf, team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** «Marina Soler» o «Marina y Rubén» o «Marina y 2 más». */
export function useNombres() {
  const { ds } = useHub()
  return (ids: string[]) => {
    const n = ids.map((id) => personOf(ds, id)?.name ?? '')
    const corto = (x: string) => x.split(' ')[0]
    return n.length < 2 ? n[0] : n.length === 2 ? `${corto(n[0])} y ${corto(n[1])}` : `${corto(n[0])} y ${n.length - 1} más`
  }
}

/** `solo`: en las tarjetas, sin nombres. Los cambios se guardan al cerrar la lista. */
export function Responsables({ ids, onChange, de, solo, align = 'end', className }: { ids: string[]; onChange: (ids: string[]) => void; de: string; solo?: boolean; align?: 'start' | 'end'; className?: string }) {
  const { ds } = useHub()
  const nombres = useNombres()
  const [open, setOpen] = useState(false)
  const [sel, setSel] = useState(ids)
  const cierra = (o: boolean) => {
    if (o) setSel(ids)
    else if (sel.length && sel.join() !== ids.join()) onChange(sel)
    setOpen(o)
  }
  const fuera = ids.map((id) => personOf(ds, id)).filter((p) => p && p.availability !== 'disponible')
  return (
    <Menu.Root modal={false} open={open} onOpenChange={cierra}>
      <Menu.Trigger
        aria-label={`Responsables de ${de}: ${nombres(ids)}. Cambiar`} title={fuera.length ? `${fuera[0]!.name} está fuera. ${fuera[0]!.availabilityNote}` : `${nombres(ids)}. Pulsa para cambiar`}
        className={cn('inline-flex h-8 max-w-full items-center gap-1.5 rounded-lg px-1.5 text-sm hover:bg-muted', className)}
      >
        <span className={cn('inline-flex', fuera.length > 0 && 'rounded-full ring-2 ring-warn')}><AvatarStack ids={ids} size={22} /></span>
        {!solo && <span className="truncate">{nombres(ids)}</span>}
        {!solo && <ChevronDown size={14} className="shrink-0 text-muted-foreground" aria-hidden />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align={align} sideOffset={6} collisionPadding={12} className="animate-rise z-[70] max-h-[70dvh] min-w-64 overflow-y-auto rounded-xl border bg-popover p-1 text-foreground shadow-lg">
          <Menu.Label className="px-2.5 pt-1.5 pb-1 text-xs text-muted-foreground">Una o varias personas</Menu.Label>
          {team(ds).map((p) => {
            const on = sel.includes(p.id)
            return (
              <Menu.Item key={p.id} role="menuitemcheckbox" aria-checked={on} onSelect={(e) => { e.preventDefault(); setSel(on ? (sel.length > 1 ? sel.filter((x) => x !== p.id) : sel) : [...sel, p.id]) }} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-muted">
                <Avatar person={p} size={24} />
                <span className="min-w-0 flex-1"><span className="block">{p.name}</span><span className={cn('block text-xs', p.availability === 'disponible' ? 'text-muted-foreground' : 'font-medium text-warn')}>{p.availability === 'disponible' ? p.role : `${p.availability === 'vacaciones' ? 'De vacaciones' : 'Fuera'}. ${p.availabilityNote}`}</span></span>
                <span className={cn('grid size-5 shrink-0 place-items-center rounded-md border', on ? 'border-primary bg-primary text-primary-foreground' : 'border-input')}>{on && <Check size={13} strokeWidth={3} aria-hidden />}</span>
              </Menu.Item>
            )
          })}
          <div className="border-t p-1.5"><Button size="sm" className="w-full" onClick={() => cierra(false)}>Listo</Button></div>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
