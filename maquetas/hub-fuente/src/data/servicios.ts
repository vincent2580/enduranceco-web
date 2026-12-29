/** Lo que se vende y de cuál es cada proyecto y cada oportunidad de la demo. La lista completa, con sus datos, está en ofertas.ts. */
import type { Deal, Project, Servicio } from './types'

/** Azules para lo que se da en persona, morado para el CRM y beige para los infoproductos. */
export type Tono = 'cielo' | 'azul' | 'marino' | 'acero' | 'morado' | 'beige' | 'arena'
export const TONOS: Record<Tono, { label: string; chip: string; /** Para las gráficas. */ color: string }> = {
  cielo: { label: 'Azul claro', chip: 'bg-[#dcf2fd] text-[#0b5f87]', color: '#6fbfe6' },
  azul: { label: 'Azul', chip: 'bg-[#bcd5f8] text-[#173f7f]', color: '#5a8fdc' },
  marino: { label: 'Azul oscuro', chip: 'bg-[#2f5f9e] text-white', color: '#2f5f9e' },
  acero: { label: 'Azul gris', chip: 'bg-[#cddde6] text-[#264d61]', color: '#7d9fb1' },
  morado: { label: 'Morado', chip: 'bg-[#e6ddfb] text-[#5535a8]', color: '#8b6fd6' },
  beige: { label: 'Beige', chip: 'bg-[#f0e3c4] text-[#665018]', color: '#c9a24a' },
  arena: { label: 'Beige claro', chip: 'bg-[#f8f1e0] text-[#6d5a2c]', color: '#dfcd9c' },
}
interface Ref { id: string; label: string; tono: Tono }
const BASE: Ref[] = [
  { id: 'charla', label: 'Charla', tono: 'cielo' },
  { id: 'taller', label: 'Taller', tono: 'azul' },
  { id: 'consultoria', label: 'Consultoría', tono: 'marino' },
  { id: 'crm', label: 'CRM', tono: 'morado' },
  { id: 'curso', label: 'Curso', tono: 'beige' },
]
let todas: Ref[] = [...BASE, { id: 'ebook', label: 'Ebook', tono: 'arena' }]
/** Los que se venden (el ebook es gratis). Es siempre la misma lista: cambia por dentro al crear o editar una oferta. */
export const SERVICIOS: Ref[] = [...BASE]
export function ponOfertas(list: Ref[]) {
  if (list === todas) return
  todas = list
  SERVICIOS.splice(0, SERVICIOS.length, ...list.filter((o) => o.id !== 'ebook'))
}
export const servicio = (id: Servicio) => todas.find((s) => s.id === id)?.label ?? 'Otro'
export const chipDe = (id: Servicio) => TONOS[todas.find((s) => s.id === id)?.tono ?? 'acero'].chip

export const colorDe = (id: Servicio) => TONOS[todas.find((s) => s.id === id)?.tono ?? 'acero'].color

const DE: Record<string, string> = {
  charla: 'escuela-pulso charla-lago d-lago d-almarza  encuesta-encina d-encina d-encina-2 d-faro-0',
  taller: 'cierre-alcor recepcion-brisa formacion-rumbo cierre-norteluz d-alcor d-alcor-2 d-brisa d-brisa-2 d-rumbo d-norteluz d-norteluz-2 d-tildea d-mirasol d-letras d-orilla-0  turnos-sol d-sol d-sol-2 d-cantera d-noria',
  crm: 'crm-marvela d-marvela d-valmira-2 d-tordesol-2  ventas-prado web-lince d-prado d-prado-2 d-lana d-bahia d-lince-0',
  curso: 'curso-luna curso-video d-luna d-pulso-web  d-faro',
}
const de = (id: string): Servicio => BASE.find((s) => DE[s.id]?.split(' ').includes(id))?.id ?? 'consultoria'
type Sin<T> = Omit<T, 'service'>
export const conServicio = <T extends { projects: Sin<Project>[]; deals: Sin<Deal>[] }>(d: T) => ({
  ...d,
  projects: d.projects.map((p): Project => ({ ...p, service: de(p.id) })),
  deals: d.deals.map((x): Deal => ({ ...x, service: de(x.id) })),
})
