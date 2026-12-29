/** Los cinco servicios que se venden y de cuál es cada proyecto y cada oportunidad de la demo. */
import type { Deal, Project, Servicio } from './types'

export const SERVICIOS: { id: Servicio; label: string }[] = [
  { id: 'charla', label: 'Charla' },
  { id: 'taller', label: 'Taller' },
  { id: 'consultoria', label: 'Consultoría' },
  { id: 'crm', label: 'CRM' },
  { id: 'curso', label: 'Curso' },
]
export const servicio = (id: Servicio) => SERVICIOS.find((s) => s.id === id)!.label

const DE: Partial<Record<Servicio, string>> = {
  charla: 'escuela-pulso charla-lago d-lago d-almarza  encuesta-encina d-encina d-encina-2 d-faro-0',
  taller: 'cierre-alcor recepcion-brisa formacion-rumbo cierre-norteluz d-alcor d-alcor-2 d-brisa d-brisa-2 d-rumbo d-norteluz d-norteluz-2 d-tildea d-mirasol d-letras d-orilla-0  turnos-sol d-sol d-sol-2 d-cantera d-noria',
  crm: 'crm-marvela d-marvela d-valmira-2 d-tordesol-2  ventas-prado web-lince d-prado d-prado-2 d-lana d-bahia d-lince-0',
  curso: 'curso-luna curso-video d-luna d-pulso-web  d-faro',
}
const de = (id: string): Servicio => SERVICIOS.find((s) => DE[s.id]?.split(' ').includes(id))?.id ?? 'consultoria'
type Sin<T> = Omit<T, 'service'>
export const conServicio = <T extends { projects: Sin<Project>[]; deals: Sin<Deal>[] }>(d: T) => ({
  ...d,
  projects: d.projects.map((p): Project => ({ ...p, service: de(p.id) })),
  deals: d.deals.map((x): Deal => ({ ...x, service: de(x.id) })),
})
