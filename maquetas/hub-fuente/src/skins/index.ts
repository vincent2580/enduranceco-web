import { IA } from '@/nombre-asistente'
import type { ModuleKey, SkinId } from '@/data/types'

export interface Skin {
  id: SkinId
  company: string
  /** Nombre en la barra lateral: "Endurance & Co" + "Hub". */
  wordmark: string
  suffix: string
  hint?: string
  /** Símbolo en blanco para la barra oscura. null = inicial de `wordmark` en un cuadrado. */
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
    colors: { sidebar: '#0B1220', primary: '#0072A3', signal: '#3FD0FF', ground: '#F2F5F9' },
    chart: ['#244D9E', '#0072A3', '#8A6A35', '#8E99AB', '#6B4FD8'], headingFont: 'Outfit',
  },
  generico: {
    id: 'generico', company: 'Norte Consultores', wordmark: 'Hub', suffix: '', hint: 'tu marca aquí', logo: null, directorLabel: 'Cabina de dirección',
    tagline: 'El producto, con la marca de otra empresa',
    colors: { sidebar: '#20242E', primary: '#3F4C8C', signal: '#A9B4E8', ground: '#F6F6F7' },
    chart: ['#3F4C8C', '#2F6F73', '#A2502C', '#8D919C', '#8A4B6B'], headingFont: 'Inter',
  },
  // Nombre y colores provisionales, hasta tener el logo y los colores de Synapsis.
  synapsis: {
    id: 'synapsis', company: 'Synapsis', wordmark: 'Synapsis', suffix: 'CRM', logo: null, directorLabel: 'Cabina de dirección',
    tagline: 'Maqueta del CRM para Synapsis',
    colors: { sidebar: '#10292B', primary: '#0F6E6B', signal: '#5FE0CF', ground: '#F3F7F6' },
    chart: ['#0F6E6B', '#3E5C9A', '#A2602C', '#8A9698', '#7B4B87'], headingFont: 'Outfit',
  },
}
export const SKIN_ORDER: SkinId[] = ['endurance', 'generico', 'synapsis']

export const MODULES: { key: ModuleKey; label: string; about: string }[] = [
  { key: 'direccion', label: 'Cabina de dirección', about: 'Decisiones, tiempo y salud de los proyectos para quien dirige.' },
  { key: 'foco', label: 'Modo foco', about: 'Una tarea en pantalla y Slack en silencio.' },
  { key: 'slack', label: 'Slack', about: 'Leer y escribir en los canales sin salir del Hub.' },
  { key: 'clientes', label: 'Clientes (CRM)', about: 'Organizaciones, negocios, contratos y avisos.' },
  { key: 'asistente', label: `${IA.El} propone`, about: 'Propone cambios y una persona los aprueba.' },
]
