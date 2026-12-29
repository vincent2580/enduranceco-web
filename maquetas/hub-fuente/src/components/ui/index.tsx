/** Piezas básicas. Todas aceptan className. */
import * as DialogP from '@radix-ui/react-dialog'
import * as Menu from '@radix-ui/react-dropdown-menu'
import * as SwitchP from '@radix-ui/react-switch'
import * as TabsP from '@radix-ui/react-tabs'
import { Check, ChevronDown, X } from 'lucide-react'
import { type ComponentProps, type ReactNode, useEffect, useRef } from 'react'
import type { Tone } from '@/lib/constants'
import { cn } from '@/lib/utils'

export { Button } from './button'

export const Card = ({ className, ...p }: ComponentProps<'section'>) => <section className={cn('rounded-xl border bg-card shadow-card', className)} {...p} />
/** Cabecera de tarjeta: título, texto y acción a la derecha. */
export function CardHeader({ title, text, action, icon, className }: { title: ReactNode; text?: ReactNode; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex items-start justify-between gap-3 px-5 pt-4 pb-3', className)}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </h2>
        {text && <p className="mt-0.5 text-[13px] text-muted-foreground">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  )
}
export const CardBody = ({ className, ...p }: ComponentProps<'div'>) => <div className={cn('px-5 pb-5', className)} {...p} />

const TONES: Record<Tone, string> = {
  neutral: 'bg-muted text-soft',
  primary: 'bg-primary-soft text-primary',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  bad: 'bg-bad-soft text-bad',
  info: 'bg-info-soft text-info',
}
export function Badge({ tone = 'neutral', className, ...p }: ComponentProps<'span'> & { tone?: Tone }) {
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', TONES[tone], className)} {...p} />
}

export function Progress({ value, label, className }: { value: number; label: string; className?: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={cn('h-1.5 overflow-hidden rounded-full bg-muted', className)}>
      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
    </div>
  )
}

export function Switch({ className, ...p }: ComponentProps<typeof SwitchP.Root>) {
  return (
    <SwitchP.Root className={cn('relative h-6 w-11 shrink-0 rounded-full bg-input transition-colors data-[state=checked]:bg-primary', className)} {...p}>
      <SwitchP.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-[22px]" />
    </SwitchP.Root>
  )
}

export const Input = ({ className, ...p }: ComponentProps<'input'>) => (
  <input className={cn('h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground', className)} {...p} />
)
export const Textarea = ({ className, ...p }: ComponentProps<'textarea'>) => (
  <textarea className={cn('w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground', className)} {...p} />
)

/** Pestañas. <Tabs value onValueChange><TabsList><Tab value>…</Tab></TabsList><TabPanel value>…</TabPanel></Tabs> */
export const Tabs = TabsP.Root
export function TabsList({ className, ...p }: ComponentProps<typeof TabsP.List>) {
  const list = useRef<HTMLDivElement>(null)
  // En el móvil no caben todas: la pestaña abierta se trae siempre a la vista.
  useEffect(() => {
    const el = list.current!
    const show = () => {
      const tab = el.querySelector<HTMLElement>('[data-state=active]')
      if (tab) el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2
    }
    show()
    const watch = new MutationObserver(show)
    watch.observe(el, { subtree: true, attributeFilter: ['data-state'] })
    return () => watch.disconnect()
  }, [])
  return <TabsP.List ref={list} className={cn('relative flex gap-1 overflow-x-auto border-b [scrollbar-width:none]', className)} {...p} />
}
export const Tab = ({ className, ...p }: ComponentProps<typeof TabsP.Trigger>) => (
  <TabsP.Trigger
    className={cn('-mb-px inline-flex h-11 shrink-0 items-center border-b-2 border-transparent px-3 text-sm font-medium text-muted-foreground -outline-offset-2 transition-colors hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground', className)}
    {...p}
  />
)
export const TabPanel = ({ className, ...p }: ComponentProps<typeof TabsP.Content>) => <TabsP.Content className={cn('pt-5', className)} {...p} />

/** Ventana. Controlada con open / onOpenChange. */
export function Dialog({ open, onOpenChange, title, text, children, className }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; text?: string; children: ReactNode; className?: string }) {
  return (
    <DialogP.Root open={open} onOpenChange={onOpenChange}>
      <DialogP.Portal>
        <DialogP.Overlay className="fixed inset-0 z-[60] bg-[rgb(14_26_51/0.52)] backdrop-blur-[3px]" />
        <DialogP.Content
          {...(text ? {} : { 'aria-describedby': undefined })}
          className={cn('animate-rise fixed inset-x-3 bottom-3 z-[61] max-h-[88dvh] overflow-y-auto rounded-2xl bg-card p-5 shadow-xl sm:inset-x-auto sm:top-[12vh] sm:bottom-auto sm:left-1/2 sm:w-[min(32rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:p-6', className)}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <DialogP.Title className="text-lg">{title}</DialogP.Title>
              {text && <DialogP.Description className="mt-1 text-sm text-muted-foreground">{text}</DialogP.Description>}
            </div>
            <DialogP.Close aria-label="Cerrar" className="-mt-1 -mr-1 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
              <X size={18} />
            </DialogP.Close>
          </div>
          {children}
        </DialogP.Content>
      </DialogP.Portal>
    </DialogP.Root>
  )
}

export interface PickerOption<T extends string> {
  value: T
  label: string
  hint?: string
  icon?: ReactNode
}
/** Lista para elegir una opción (filtros, "Ver como", aspecto). */
export function Picker<T extends string>({ value, onChange, options, label, trigger, align = 'start', className }: {
  value: T
  onChange: (v: T) => void
  options: PickerOption<T>[]
  /** Nombre accesible y título de la lista. */
  label: string
  /** Contenido del botón. Si falta, se enseña la opción elegida. */
  trigger?: ReactNode
  align?: 'start' | 'end'
  className?: string
}) {
  const cur = options.find((o) => o.value === value)
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger aria-label={`${label}: ${cur?.label ?? 'elegir'}`} className={cn('inline-flex h-9 items-center gap-2 rounded-lg bg-boton px-3 text-sm font-medium whitespace-nowrap hover:bg-boton-hover', className)}>
        {trigger ?? (
          <>
            {cur?.icon}
            {cur?.label}
          </>
        )}
        <ChevronDown size={14} className="shrink-0 text-muted-foreground" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align={align} sideOffset={6} collisionPadding={12} className="animate-rise z-[70] max-h-[70dvh] min-w-56 overflow-y-auto rounded-xl border bg-popover p-1 text-foreground shadow-lg">
          <Menu.Label className="px-2.5 pt-1.5 pb-1 text-xs text-muted-foreground">{label}</Menu.Label>
          <Menu.RadioGroup value={value} onValueChange={(v) => onChange(v as T)}>
            {options.map((o) => (
              <Menu.RadioItem key={o.value} value={o.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-muted">
                {o.icon}
                <span className="min-w-0 flex-1">
                  <span className="block">{o.label}</span>
                  {o.hint && <span className="block text-xs text-muted-foreground">{o.hint}</span>}
                </span>
                <Menu.ItemIndicator>
                  <Check size={15} className="text-primary" />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

/** Menú de acciones (tres puntos). items: { label, icon, onSelect } */
export function ActionMenu({ trigger, label, items, align = 'end' }: { trigger: ReactNode; label: string; items: { label: string; icon?: ReactNode; onSelect: () => void }[]; align?: 'start' | 'end' }) {
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger asChild aria-label={label}>
        {trigger}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content align={align} sideOffset={4} collisionPadding={12} className="animate-rise z-[70] min-w-52 rounded-xl border bg-popover p-1 text-foreground shadow-lg">
          {items.map((i) => (
            <Menu.Item key={i.label} onSelect={i.onSelect} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm outline-none data-[highlighted]:bg-muted">
              {i.icon}
              {i.label}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
