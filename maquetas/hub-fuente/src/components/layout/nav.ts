import { IA } from '@/nombre-asistente'
import { Building2, CalendarDays, Compass, FolderKanban, Hash, House, ListTodo, type LucideIcon, Megaphone, Settings, Sparkles, UserPlus, Users, Workflow } from 'lucide-react'
import type { ModuleKey } from '@/data/types'
import type { Skin } from '@/skins'

export interface NavEntry {
  to: string
  label: string
  /** Nombre corto para la barra del móvil. */
  short: string
  icon: LucideIcon
  module?: ModuleKey
  group: 'dia' | 'demo'
}
export const navEntries = (skin: Skin): NavEntry[] => [
  { to: '/hoy', label: 'Hoy', short: 'Hoy', icon: House, group: 'dia' },
  { to: '/direccion', label: skin.directorLabel, short: 'Cabina', icon: Compass, module: 'direccion', group: 'dia' },
  { to: '/tareas', label: 'Tareas y acciones', short: 'Tareas', icon: ListTodo, group: 'dia' },
  { to: '/calendario', label: 'Calendario', short: 'Calendario', icon: CalendarDays, module: 'calendario', group: 'dia' },
  { to: '/proyectos', label: 'Proyectos', short: 'Proyectos', icon: FolderKanban, group: 'dia' },
  { to: '/equipo', label: 'Equipo', short: 'Equipo', icon: Users, group: 'dia' },
  { to: '/slack', label: 'Slack', short: 'Slack', icon: Hash, module: 'slack', group: 'dia' },
  { to: '/clientes', label: 'Clientes', short: 'Clientes', icon: Building2, module: 'clientes', group: 'dia' },
  { to: '/leads', label: 'Leads', short: 'Leads', icon: UserPlus, module: 'leads', group: 'dia' },
  { to: '/trafico', label: 'Tráfico', short: 'Tráfico', icon: Megaphone, module: 'trafico', group: 'dia' },
  { to: '/asistente', label: `${IA.El} propone`, short: IA.nombre, icon: Sparkles, module: 'asistente', group: 'dia' },
  { to: '/como-funciona', label: 'Cómo funciona', short: 'Cómo funciona', icon: Workflow, group: 'demo' },
  { to: '/ajustes', label: 'Ajustes', short: 'Ajustes', icon: Settings, group: 'demo' },
]
/** Barra del móvil: los 5 primeros que estén encendidos; el resto va en "Más". */
export const PHONE_ORDER = ['/hoy', '/tareas', '/calendario', '/slack', '/clientes', '/direccion', '/proyectos', '/leads', '/asistente', '/equipo']
