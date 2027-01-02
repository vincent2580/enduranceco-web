import { Ellipsis, PanelLeftClose, PanelLeftOpen, Plus, Route, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAbrir } from '@/components/acciones/Acciones'
import { Avatar } from '@/components/shared'
import { Button, Dialog, Picker } from '@/components/ui'
import { team } from '@/lib/selectors'
import { vencidas } from '@/lib/dinero'
import { cn } from '@/lib/utils'
import { SKIN_ORDER, SKINS, type Skin } from '@/skins'
import { useHub } from '@/state/hub'
import { AvisosCalendario } from '@/pages/calendario/Avisos'
import { RelojSlack, useSlackUnread } from '@/state/slack'
import { useTour } from '@/tour/Tour'
import { Bell } from './Bell'
import { CommandList } from './CommandList'
import { EnCurso, Proxima } from './Proxima'
import { navEntries, type NavEntry, PHONE_ORDER } from './nav'

export function Wordmark({ skin, className, textClass }: { skin: Skin; className?: string; textClass?: string }) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      {skin.logo ? (
        <img src={skin.logo} alt="" className="size-8 shrink-0" />
      ) : (
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-signal text-base font-bold text-sidebar">H</span>
      )}
      <span className={cn('min-w-0 leading-tight', textClass)}>
        <span className="font-heading block truncate text-[17px] font-semibold tracking-tight">
          {skin.wordmark}
          {skin.suffix && <span className="font-medium text-sidebar-muted max-sm:hidden">{skin.id === 'endurance' ? ' · ' : ' '}{skin.suffix}</span>}
        </span>
        {skin.hint && <span className="block text-xs text-sidebar-muted">{skin.hint}</span>}
      </span>
    </span>
  )
}

const DemoNota = ({ className }: { className?: string }) => <span className={cn('shrink-0 text-[13px] whitespace-nowrap text-muted-foreground', className)}>Datos de demostración</span>

/** Avisos pendientes por pantalla, para los números del menú. */
function useCounts(): Record<string, number> {
  const { ds, isDirector } = useHub()
  const slack = useSlackUnread()
  return {
    '/direccion': isDirector ? ds.decisions.length : 0,
    '/slack': slack,
    '/facturacion': vencidas(ds).length,
    '/asistente': ds.proposals.length,
  }
}

/** Textos del menú: solo se ven con el menú abierto. */
const ABIERTO = 'opacity-0 transition-opacity duration-150 group-data-[abierto=true]/menu:opacity-100'

/** Botón del pie del menú, igual que un enlace. */
const PIE = 'flex h-10 w-full items-center gap-3 rounded-lg px-[11px] text-sm font-medium text-sidebar-muted transition-colors hover:bg-white/5 hover:text-sidebar-foreground'

function SideLink({ entry, count, open, end, expanded, onClick }: { entry: Pick<NavEntry, 'to' | 'label' | 'icon'>; count?: number; open: boolean; end?: boolean; expanded?: boolean; onClick?: () => void }) {
  return (
    <NavLink
      to={entry.to}
      end={end}
      aria-expanded={expanded}
      onClick={onClick}
      title={open ? undefined : entry.label}
      className={({ isActive }) =>
        cn('relative flex h-10 items-center gap-3 rounded-lg px-[11px] text-sm font-medium -outline-offset-2 transition-colors duration-200', isActive ? 'bg-sidebar-raised text-sidebar-foreground [&_svg]:text-signal' : 'text-sidebar-muted hover:bg-white/5 hover:text-sidebar-foreground')
      }
    >
      <entry.icon size={18} className="shrink-0" aria-hidden />
      {!!count && <span aria-hidden className="absolute top-1.5 left-6 size-2 rounded-full bg-signal ring-2 ring-sidebar transition-opacity group-data-[abierto=true]/menu:opacity-0" />}
      <span className={cn('flex-1 truncate', ABIERTO)}>{entry.label}</span>
      {!!count && <span className={cn('tnum rounded-full bg-white/12 px-1.5 text-xs text-sidebar-foreground', ABIERTO)}>{count}</span>}
    </NavLink>
  )
}

/** Apartado con subapartados: al entrar se despliegan con una transición, dentro de un recuadro. Pulsar otra vez el de arriba lo pliega (y vuelve a su resumen). */
function SideGroup({ entry, count, open }: { entry: NavEntry; count?: number; open: boolean }) {
  const inside = useLocation().pathname.startsWith(entry.to)
  const [plegado, setPlegado] = useState(false)
  useEffect(() => { if (!inside) setPlegado(false) }, [inside])
  const abierto = inside && !plegado
  return (
    <div role="group" aria-label={entry.label} data-desplegado={abierto} className={cn('rounded-xl ring-1 transition-[background-color,box-shadow,margin] duration-300 ease-out', abierto ? 'my-1 bg-white/[0.05] ring-white/15' : 'bg-transparent ring-transparent')}>
      <SideLink entry={entry} count={count} open={open} end={abierto} expanded={abierto} onClick={() => inside && setPlegado(!plegado)} />
      <div className={cn('grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]', abierto ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0')}>
        <div className="min-h-0 overflow-hidden">{entry.children!.map((c) => <div key={c.to} className="pt-0.5"><SideLink entry={c} open={open} /></div>)}</div>
      </div>
    </div>
  )
}

export function AppLayout() {
  const { skin, skinId, ds, me, modules, actions } = useHub()
  const tour = useTour()
  const { crear } = useAbrir()
  const { pathname } = useLocation()
  const [cmd, setCmd] = useState(false)
  const [more, setMore] = useState(false)
  const [menu, setMenu] = useState(() => innerWidth >= 1280)
  const counts = useCounts()
  const entries = navEntries(skin).filter((e) => !e.module || modules[e.module])
  const phone = PHONE_ORDER.map((to) => entries.find((e) => e.to === to)).filter((e): e is NavEntry => !!e).slice(0, 5)
  const rest = entries.filter((e) => !phone.includes(e))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmd((o) => !o)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => {
    scrollTo(0, 0)
    setMore(false)
  }, [pathname])

  const people = team(ds).map((p) => ({ value: p.id, label: p.name, hint: p.role, icon: <Avatar person={p} size={26} /> }))
  const skins = SKIN_ORDER.map((id) => ({
    value: id, label: SKINS[id].company, hint: SKINS[id].tagline,
    icon: <span aria-hidden className="size-5 shrink-0 rounded-md border-4" style={{ background: SKINS[id].colors.primary, borderColor: SKINS[id].colors.sidebar }} />,
  }))
  const personPicker = (
    <Picker
      label="Ver como" value={me.id} onChange={actions.setPerson} options={people} align="end" className="h-12 shrink-0 gap-2.5 border-0 bg-transparent px-2 max-lg:h-10"
      trigger={
        <>
          <Avatar person={me} size={32} />
          <span className="grid max-w-36 text-left leading-tight max-lg:hidden"><span className="truncate font-semibold">{me.name}</span><span className="truncate text-xs font-normal text-muted-foreground">{me.role}</span></span>
          <span className="max-w-32 truncate lg:hidden">{me.name}</span>
        </>
      }
    />
  )
  const skinPicker = (className?: string) => <Picker label="Aspecto y empresa" value={skinId} onChange={actions.setSkin} options={skins} align="end" className={className} />

  return (
    <div className="min-h-dvh">
      <a href="#contenido" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus() }} className="fixed top-2 left-2 z-[90] -translate-y-16 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground focus:translate-y-0">
        Saltar al contenido
      </a>

      {/* Completo o solo iconos. Solo cambia con su botón, y el contenido ocupa el resto. */}
      <aside
        data-abierto={menu}
        className="group/menu on-dark fixed inset-y-0 left-0 z-40 hidden w-16 flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[width] duration-200 data-[abierto=true]:w-68 lg:flex"
      >
        <NavLink to="/hoy" aria-label={`${skin.company} Hub, ir a Hoy`} className="px-4 pt-4 pb-5">
          <Wordmark skin={skin} className="w-60" textClass={ABIERTO} />
        </NavLink>
        <nav aria-label="Principal" className="flex-1 space-y-0.5 overflow-x-hidden overflow-y-auto px-3 pt-1 [scrollbar-width:none]">
          {entries.filter((e) => e.group === 'dia').map((e) => (e.children ? <SideGroup key={e.to} entry={e} count={counts[e.to]} open={menu} /> : <SideLink key={e.to} entry={e} count={counts[e.to]} open={menu} />))}
        </nav>
        <div className="space-y-0.5 border-t border-white/10 px-3 py-3">
          {entries.filter((e) => e.group === 'fin').map((e) => <SideLink key={e.to} entry={e} open={menu} />)}
          <button type="button" aria-expanded={menu} aria-label={menu ? 'Ocultar menú' : 'Mostrar menú'} title={menu ? 'Ocultar menú' : 'Mostrar menú'} onClick={() => setMenu(!menu)} className={PIE}>
            {menu ? <PanelLeftClose size={18} className="shrink-0" aria-hidden /> : <PanelLeftOpen size={18} className="shrink-0" aria-hidden />}
            <span className={cn('truncate', ABIERTO)}>Ocultar menú</span>
          </button>
        </div>
      </aside>

      <div className={cn('transition-[padding] duration-200', menu ? 'lg:pl-68' : 'lg:pl-16')}>
        <RelojSlack />
        <AvisosCalendario />
        <header className="barra sticky top-0 z-30 border-b bg-card">
          {/* Escritorio */}
          <div className="hidden h-16 items-center gap-3 px-6 lg:flex">
            <button type="button" onClick={() => setCmd(true)} className="flex h-10 w-full max-w-[25rem] min-w-10 items-center gap-2.5 overflow-hidden rounded-lg border bg-background px-3 text-sm text-muted-foreground hover:border-ring">
              <Search size={16} className="shrink-0" aria-hidden />
              <span className="flex-1 truncate text-left">Buscar</span>
              <kbd className="font-mono text-xs">⌘K</kbd>
            </button>
            <DemoNota className="mr-auto" />
            <Proxima />
            <button type="button" aria-label="Crear una tarea o una reunión" title="Crear una tarea o una reunión" onClick={() => crear()} className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted hover:brightness-125"><Plus size={20} aria-hidden /></button>
            {personPicker}
            <Bell />
          </div>
          {/* Móvil y tableta */}
          <div className="on-dark bg-sidebar text-sidebar-foreground lg:hidden">
            <div className="flex h-14 items-center gap-1 px-4">
              <Wordmark skin={skin} className="mr-auto" />
              <Button variant="dark" size="icon" className="border-0" aria-label="Buscar" onClick={() => setCmd(true)}><Search size={19} /></Button>
              <Button variant="dark" size="icon" className="border-0" aria-label="Crear una tarea o una reunión" onClick={() => crear()}><Plus size={21} /></Button>
              <Proxima dark />
              <Bell dark />
            </div>
          </div>
          <div className="flex h-11 items-center gap-2 px-4 lg:hidden">
            <DemoNota className="mr-auto" />
            {personPicker}
          </div>
        </header>

        <main id="contenido" tabIndex={-1} className="px-4 pt-6 pb-28 outline-none lg:px-6 lg:pb-16">
          <EnCurso />
          <Outlet />
        </main>
      </div>

      <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 grid border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden" style={{ gridTemplateColumns: `repeat(${phone.length + 1}, minmax(0, 1fr))` }}>
        {phone.map((e) => (
          <NavLink key={e.to} to={e.to} className={({ isActive }) => cn('relative flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium -outline-offset-2', isActive ? 'text-primary' : 'text-muted-foreground')}>
            <span className="relative">
              <e.icon size={20} aria-hidden />
              {!!counts[e.to] && <span className="tnum absolute -top-1.5 left-3 min-w-4 rounded-full bg-primary px-1 text-center text-[11px] leading-4 text-primary-foreground">{counts[e.to]}</span>}
            </span>
            {e.short}
          </NavLink>
        ))}
        <button type="button" onClick={() => setMore(true)} className={cn('flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium -outline-offset-2', rest.some((e) => pathname.startsWith(e.to)) ? 'text-primary' : 'text-muted-foreground')}>
          <Ellipsis size={20} aria-hidden />
          Más
        </button>
      </nav>

      <Dialog open={more} onOpenChange={setMore} title="Más">
        <div className="grid grid-cols-2 gap-2">
          {rest.map((e) => (
            <NavLink key={e.to} to={e.to} onClick={() => setMore(false)} className="flex h-12 items-center gap-2.5 rounded-lg border px-3 text-sm font-medium">
              <e.icon size={17} className="text-primary" aria-hidden />
              {e.label}
            </NavLink>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 border-t pt-4">
          <Button variant="outline" onClick={() => { setMore(false); tour.start() }}><Route size={16} aria-hidden />Visita guiada</Button>
          {skinPicker('h-10 w-full justify-center')}
        </div>
      </Dialog>
      <CommandList open={cmd} onOpenChange={setCmd} />
    </div>
  )
}
