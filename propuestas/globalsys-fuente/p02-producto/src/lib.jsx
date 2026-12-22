import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  BadgeCheck, Briefcase, Building2, Calculator, CalendarClock, Car, ChartColumn, CodeXml, Database, Files, FolderOpen,
  Globe, HeartHandshake, HeartPulse, House, KeyRound, Landmark, Layers, LifeBuoy, ListChecks, MessageSquare, Network,
  Percent, Plug, Server, ShieldAlert, ShieldCheck, SlidersHorizontal, Smartphone, UserRound, Users, UsersRound, Wallet,
  Workflow,
} from 'lucide-react'

/* ---------- content (static snapshot, /propuestas/globalsys/shared/data/content.js) ---------- */
export const C = window.GS_CONTENT
export const DEMO_LABEL = 'Demo — datos ficticios'
export const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]))
export const MOD = byId(C.modulos)
export const PROD = byId(C.productos)
export const CONF = byId(C.confirm)
export const PLAN = byId(C.planes.items)

/* The plans in the snapshot are cumulative ("Todo lo de Esencial, más:") */
export const PLAN_MODULES = {}
C.planes.items.forEach((p, i, all) => {
  PLAN_MODULES[p.id] = [...(i ? PLAN_MODULES[all[i - 1].id] : []), ...p.modulos]
})

/* ---------- icons ---------- */
const ICONS = {
  globe: Globe, 'sliders-horizontal': SlidersHorizontal, files: Files, 'shield-check': ShieldCheck, 'badge-check': BadgeCheck,
  layers: Layers, 'calendar-clock': CalendarClock, wallet: Wallet, percent: Percent, 'shield-alert': ShieldAlert,
  network: Network, 'folder-open': FolderOpen, users: Users, 'list-checks': ListChecks, 'message-square': MessageSquare,
  'bar-chart-3': ChartColumn, calculator: Calculator, 'key-round': KeyRound, 'heart-pulse': HeartPulse, smartphone: Smartphone,
  landmark: Landmark, 'code-2': CodeXml, plug: Plug, 'life-buoy': LifeBuoy, database: Database, workflow: Workflow,
  server: Server, 'user-round': UserRound, 'users-round': UsersRound, 'building-2': Building2, car: Car,
  'heart-handshake': HeartHandshake, house: House, briefcase: Briefcase,
}
export function Icon({ name, size = 20, className = '', ...rest }) {
  const I = ICONS[name] || Layers
  return <I size={size} strokeWidth={1.9} className={`shrink-0 ${className}`} aria-hidden="true" {...rest} />
}

/* ---------- hash router: "#/demo/cobros?paso=2" ---------- */
function parse() {
  const raw = window.location.hash.replace(/^#\/?/, '')
  const [path, qs = ''] = raw.split('?')
  const parts = path.split('/').filter(Boolean)
  return { parts, path: '/' + parts.join('/'), query: Object.fromEntries(new URLSearchParams(qs)) }
}
export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}
export const go = (to) => { window.location.hash = to }

/* ---------- small pieces ---------- */
/* Unconfirmed claims: the shared "Por confirmar" layer reads these attributes. The reason is never visible copy. */
export function Confirm({ id, as: Tag = 'span', children, ...rest }) {
  const c = CONF[id]
  if (!c) return <Tag {...rest}>{children}</Tag>
  return <Tag data-confirm={c.motivo} data-confirm-group={c.grupo} data-confirm-label={c.etiqueta} {...rest}>{children}</Tag>
}
export function Flag({ children = C.sitio.etiquetas.por_confirmar, className = '' }) {
  return <span className={`inline-block whitespace-nowrap rounded-[4px] border border-dashed border-current px-1.5 py-px align-middle font-sans text-[12px] font-medium leading-snug ${className}`}>{children}</span>
}
export function DemoTag({ className = '' }) {
  return <span className={`inline-block whitespace-nowrap rounded-[4px] bg-sky-200 px-2 py-0.5 text-[12px] font-semibold leading-snug text-indigo ${className}`}>{DEMO_LABEL}</span>
}
export function Img({ name, sizes = '100vw', className = '', eager = false, alt }) {
  const i = C.imagenes[name]
  return <img src={i.src_1024} srcSet={`${i.src_640} 640w, ${i.src_1024} 1024w`} sizes={sizes} width={i.w} height={i.h}
    alt={alt ?? i.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className={className} />
}
export function Estado({ v, children }) {
  return <span className="inline-block whitespace-nowrap rounded-[4px] px-2 py-0.5 text-[12px] font-semibold leading-snug"
    style={{ background: `var(${v}-100)`, color: `var(${v}-700)` }}>{children}</span>
}
/* Globe grid: the meridian motif from the brand rules (our own lines, the logo is never cut) */
export function Meridians({ className = '' }) {
  const r = 300
  return (
    <svg viewBox="0 0 620 620" className={`pointer-events-none ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <g transform="translate(310 310) rotate(-18)">
        <circle r={r} />
        {[0.32, 0.66, 0.9].map((k) => <ellipse key={k} rx={r * k} ry={r} />)}
        <path d={`M0 ${-r}V${r}M${-r} 0H${r}`} />
        {[0.34, 0.66].map((k) => {
          const w = r * Math.sqrt(1 - k * k)
          return <path key={k} d={`M${-w} ${-r * k}Q0 ${-r * k + 46} ${w} ${-r * k}M${-w} ${r * k}Q0 ${r * k - 46} ${w} ${r * k}`} />
        })}
      </g>
    </svg>
  )
}

/* ---------- shared state: demo actions, chosen modules, toast ---------- */
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [sent, setSent] = useState({})
  const [log, setLog] = useState([])
  const [done, setDone] = useState({})
  const [toast, setToast] = useState(null)
  const [picked, setPicked] = useState(() => new Set(PLAN_MODULES.esencial))
  const timer = useRef(0)

  const say = useCallback((title) => {
    clearTimeout(timer.current)
    setToast({ title, key: Date.now() })
    timer.current = setTimeout(() => setToast(null), 5200)
  }, [])
  const record = useCallback((entry) => setLog((l) => (l.some((x) => x.id === entry.id) ? l
    : [{ hora: `09:${String(Math.min(59, 12 + l.length * 4)).padStart(2, '0')}`, ...entry }, ...l])), [])

  const value = useMemo(() => ({
    sent, log, done, toast, picked, setPicked, say,
    closeToast: () => setToast(null),
    remind(p, quiet) {
      setSent((s) => ({ ...s, [p.id]: true }))
      record({ id: 'r-' + p.id, texto: `Recordatorio de renovación a ${p.cliente}`, responsable: p.ejecutivo })
      if (!quiet) say(`Recordatorio registrado para ${p.cliente}`)
    },
    notifyClaim(s) {
      setSent((x) => ({ ...x, [s.id]: true }))
      record({ id: 'c-' + s.id, texto: `Aviso a ${s.cliente} sobre ${s.numero}`, responsable: s.ejecutivo })
      say(`Aviso registrado para ${s.cliente}`)
    },
    finish(t) {
      setDone((d) => ({ ...d, [t.id]: true }))
      record({ id: 't-' + t.id, texto: t.texto, responsable: t.responsable })
      say('Tarea guardada como gestión realizada')
    },
    toggle(id) {
      setPicked((s) => {
        const n = new Set(s)
        if (n.has(id)) n.delete(id)
        else n.add(id)
        return n
      })
    },
  }), [sent, log, done, toast, picked, say, record])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
