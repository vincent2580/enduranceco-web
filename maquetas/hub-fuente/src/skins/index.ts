import { IA } from '@/nombre-asistente'
import type { ModuleKey, SkinId } from '@/data/types'

export interface Skin {
  id: SkinId
  company: string
  /** Nombre en la barra lateral: "Endurance & Co" + "Hub". */
  wordmark: string
  suffix: string
  hint?: string
  /** Símbolo en blanco para la barra oscura. null = inicial en un cuadrado. */
  logo: string | null
  directorLabel: string
  /** Quién lo usa y para qué. Para la vista previa y "Tres usos". */
  tagline: string
  /** Colores en hexadecimal para vistas previas y para recharts (que no lee variables CSS en todos los sitios). */
  colors: { sidebar: string; primary: string; signal: string; ground: string }
  /** Series de gráficos, en orden. */
  chart: string[]
  headingFont: string
}

export const SKINS: Record<SkinId, Skin> = {
  endurance: {
    id: 'endurance', company: 'Endurance & Co', wordmark: 'Endurance & Co', suffix: 'Hub', logo: './brand/endurance-mark-white.svg', directorLabel: 'Cabina de dirección',
    tagline: 'Endurance & Co gestiona a sus clientes',
    colors: { sidebar: '#0B1220', primary: '#00658F', signal: '#3FD0FF', ground: '#E6ECF3' },
    chart: ['#244D9E', '#00658F', '#8A6A35', '#8E99AB', '#6B4FD8'], headingFont: 'Outfit',
  },
  generico: {
    id: 'generico', company: 'Norte Consultores', wordmark: 'Hub', suffix: '', hint: 'tu marca aquí', logo: null, directorLabel: 'Cabina de dirección',
    tagline: 'El producto, con la marca de otra empresa',
    colors: { sidebar: '#20242E', primary: '#3F4C8C', signal: '#A9B4E8', ground: '#F6F6F7' },
    chart: ['#3F4C8C', '#2F6F73', '#A2502C', '#8D919C', '#8A4B6B'], headingFont: 'Inter',
  },
}
export const SKIN_ORDER: SkinId[] = ['endurance', 'generico']

export const MODULES: { key: ModuleKey; label: string; about: string }[] = [
  { key: 'direccion', label: 'Cabina de dirección', about: 'Decisiones, tiempo y salud de los proyectos para quien dirige.' },
  { key: 'calendario', label: 'Calendario', about: 'Reuniones, tareas, hitos y publicaciones en una sola agenda.' },
  { key: 'slack', label: 'Slack', about: 'Leer y escribir en los canales sin salir del Hub.' },
  { key: 'clientes', label: 'Clientes (CRM)', about: 'Organizaciones, oportunidades, contratos y avisos.' },
  { key: 'leads', label: 'Leads', about: 'Interesados en el curso y otros infoproductos.' },
  { key: 'trafico', label: 'Tráfico', about: 'Contenido para redes, ebook y los contactos que llegan.' },
  { key: 'asistente', label: `${IA.El} propone`, about: 'Propone cambios y una persona los aprueba.' },
]
