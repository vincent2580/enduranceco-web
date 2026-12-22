import { IA } from '@/nombre-asistente'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { Bell as BellIcon, Hash, Sparkles, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router'
import { fmtSince, fmtWhen } from '@/lib/format'
import { asksFor, channelOf, mentionsOf, personOf } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useHub } from '@/state/hub'

/** Campana: peticiones, menciones sin leer y propuestas para la persona actual. */
export function Bell({ dark }: { dark?: boolean }) {
  const { ds, me, modules, readAt } = useHub()
  const go = useNavigate()
  const items = [
    ...asksFor(ds, me.id).map((a) => ({ id: a.id, icon: UserRound, text: `${personOf(ds, a.fromId)?.name}: ${a.text}`, when: fmtSince(a.since), to: '/hoy' })),
    ...(modules.slack
      ? mentionsOf(ds, me.id).filter((m) => m.at > (readAt[m.channelId] ?? '')).slice(0, 4).map((m) => ({ id: m.id, icon: Hash, text: `${personOf(ds, m.authorId)?.name} te nombra en #${channelOf(ds, m.channelId)?.name}`, when: fmtWhen(m.at), to: `/slack?canal=${m.channelId}` }))
      : []),
    ...(modules.asistente ? ds.proposals.filter((p) => p.forId === me.id).map((p) => ({ id: p.id, icon: Sparkles, text: `${IA.El} propone: ${p.title}`, when: fmtWhen(p.createdAt), to: '/asistente' })) : []),
  ]
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={`Avisos: ${items.length}`} className={cn('relative inline-flex size-10 shrink-0 items-center justify-center rounded-lg', dark ? 'hover:bg-white/10' : 'text-soft hover:bg-muted')}>
        <BellIcon size={19} />
        {items.length > 0 && <span className="tnum absolute top-1 right-0.5 min-w-4 rounded-full bg-bad px-1 text-center text-[10px] leading-4 font-semibold text-white">{items.length}</span>}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align="end" sideOffset={6} collisionPadding={12} className="animate-rise z-[70] max-h-[70dvh] w-[min(24rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border bg-popover p-1 text-foreground shadow-lg">
          <Menu.Label className="px-3 pt-2 pb-1 text-sm font-semibold">Avisos para {me.name}</Menu.Label>
          {items.length === 0 && <p className="px-3 pt-1 pb-3 text-sm text-muted-foreground">Nada pendiente.</p>}
          {items.map((i) => (
            <Menu.Item key={i.id} onSelect={() => go(i.to)} className="flex cursor-pointer gap-3 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-muted">
              <i.icon size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0">
                <span className="line-clamp-2">{i.text}</span>
                <span className="text-xs text-muted-foreground">{i.when}</span>
              </span>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
