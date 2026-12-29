/** Textos y colores de cada estado. Un solo sitio para que todas las pantallas digan lo mismo. */
import { IA } from '@/nombre-asistente'
import type { ActivityKind, CalendarKind, Health, HelpCategory, ProjectStatus, StageId, TaskStatus, TimeKind } from '@/data/types'

export const STAGES: { id: StageId; label: string }[] = [
  { id: 'nuevo', label: 'Nuevo' },
  { id: 'cualificado', label: 'Cualificado' },
  { id: 'propuesta', label: 'Propuesta' },
  { id: 'negociacion', label: 'Negociación' },
  { id: 'ganado', label: 'Ganado' },
  { id: 'perdido', label: 'Perdido' },
]
export const stageLabel = (id: StageId) => STAGES.find((s) => s.id === id)!.label
/** Etapas que cuentan como "en negociación" para los totales. */
export const OPEN_STAGES: StageId[] = ['nuevo', 'cualificado', 'propuesta', 'negociacion']

export type Tone = 'neutral' | 'primary' | 'ok' | 'warn' | 'bad' | 'info'

export const HEALTH: Record<Health, { label: string; tone: Tone }> = {
  verde: { label: 'Va bien', tone: 'ok' },
  ambar: { label: 'Atención', tone: 'warn' },
  rojo: { label: 'En riesgo', tone: 'bad' },
}
export const PROJECT_STATUS: Record<ProjectStatus, { label: string; tone: Tone }> = {
  por_empezar: { label: 'Por empezar', tone: 'neutral' },
  activo: { label: 'En marcha', tone: 'primary' },
  en_pausa: { label: 'En pausa', tone: 'neutral' },
  cerrando: { label: 'Cerrando', tone: 'info' },
  terminado: { label: 'Terminado', tone: 'ok' },
}
export const TASK_STATUS: Record<TaskStatus, { label: string; tone: Tone }> = {
  todo: { label: 'Por hacer', tone: 'neutral' },
  doing: { label: 'En curso', tone: 'primary' },
  done: { label: 'Hecha', tone: 'ok' },
}
export const ACTIVITY_LABEL: Record<ActivityKind, string> = {
  jira: 'Jira', pr: 'Código', entrega: 'Entrega', asistente: IA.nombre, cliente: 'Cliente', decision: 'Decisión',
}
export const CALENDAR_LABEL: Record<CalendarKind, string> = { cliente: 'Cliente', interna: 'Interna', foco: 'Foco', personal: 'Personal' }
export const HELP_CATEGORIES: HelpCategory[] = ['técnico', 'revisión', 'finanzas', 'vídeo/marketing', 'correos']
export const TIME_KINDS: TimeKind[] = ['reuniones', 'foco', 'revisión', 'correo y Slack']
export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']
export const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie']
