import { IA } from '@/nombre-asistente'
import { CalendarDays, Clock, Compass, CreditCard, FileText, FolderKanban, HandCoins, Hash, House, Landmark, LayoutDashboard, ListTodo, type LucideIcon, Mail, Megaphone, Package, Palmtree, PenLine, Receipt, Settings, Share2, Sparkles, Target, UserPlus, Users, Workflow } from 'lucide-react'
import type { ModuleKey } from '@/data/types'
import type { Skin } from '@/skins'

export interface NavEntry {
  to: string
  label: string
  /** Nombre corto para la barra del móvil. */
  short: string
  icon: LucideIcon
  module?: ModuleKey
  /** 'aparte': no sale en el menú, pero sí en el buscador y en Ajustes. */
  group: 'dia' | 'fin' | 'aparte'
  /** Subapartados: se despliegan en un recuadro al entrar. */
  children?: Omit<NavEntry, 'group' | 'children' | 'short' | 'module'>[]
}
export const navEntries = (skin: Skin): NavEntry[] => [
  { to: '/hoy', label: 'Hoy', short: 'Hoy', icon: House, group: 'dia' },
  { to: '/dashboard', label: 'Dashboard', short: 'Dashboard', icon: LayoutDashboard, group: 'dia' },
  { to: '/direccion', label: skin.directorLabel, short: 'Dirección', icon: Compass, module: 'direccion', group: 'dia' },
  { to: '/ofertas', label: 'Ofertas', short: 'Ofertas', icon: Package, group: 'dia' },
  { to: '/tareas', label: 'Tareas', short: 'Tareas', icon: ListTodo, group: 'dia' },
  { to: '/calendario', label: 'Calendario', short: 'Calendario', icon: CalendarDays, module: 'calendario', group: 'dia' },
  { to: '/slack', label: 'Slack', short: 'Slack', icon: Hash, module: 'slack', group: 'dia' },
  { to: '/leads', label: 'Leads', short: 'Leads', icon: UserPlus, module: 'leads', group: 'dia' },
  { to: '/proyectos', label: 'Proyectos', short: 'Proyectos', icon: FolderKanban, group: 'dia' },
  {
    to: '/trafico', label: 'Tráfico', short: 'Tráfico', icon: Megaphone, module: 'trafico', group: 'dia',
    children: [
      { to: '/trafico/anuncios', label: 'Anuncios', icon: Target },
      { to: '/trafico/redes', label: 'Redes sociales', icon: Share2 },
      { to: '/trafico/email', label: 'Email', icon: Mail },
      { to: '/trafico/contenido', label: 'Contenido', icon: PenLine },
    ],
  },
  {
    to: '/facturacion', label: 'Facturación', short: 'Facturación', icon: Receipt, module: 'facturacion', group: 'dia',
    children: [
      { to: '/facturacion/facturas', label: 'Facturas', icon: FileText },
      { to: '/facturacion/cobros', label: 'Cobros', icon: HandCoins },
      { to: '/facturacion/gastos', label: 'Gastos', icon: CreditCard },
      { to: '/facturacion/impuestos', label: 'Impuestos', icon: Landmark },
    ],
  },
  {
    to: '/equipo', label: 'Equipo', short: 'Equipo', icon: Users, group: 'dia',
    children: [
      { to: '/equipo/horarios', label: 'Horarios', icon: Clock },
      { to: '/equipo/vacaciones', label: 'Vacaciones', icon: Palmtree },
    ],
  },
  { to: '/asistente', label: `${IA.El} propone`, short: IA.nombre, icon: Sparkles, module: 'asistente', group: 'dia' },
  { to: '/ajustes', label: 'Ajustes', short: 'Ajustes', icon: Settings, group: 'fin' },
  { to: '/como-funciona', label: 'Cómo funciona', short: 'Cómo funciona', icon: Workflow, group: 'aparte' },
]
/** Barra del móvil: los 5 primeros que estén encendidos; el resto va en "Más". */
export const PHONE_ORDER = ['/hoy', '/tareas', '/calendario', '/leads', '/proyectos', '/slack', '/dashboard', '/direccion', '/facturacion', '/equipo']
