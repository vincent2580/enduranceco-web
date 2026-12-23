import { generico } from '../generico'
import type { Dataset } from '../types'

/**
 * Synapsis: maqueta de su CRM. Todo inventado: equipo, clientes e importes.
 * De momento parte de los datos de ejemplo de `generico`. Para adaptar una parte (clientes, etapas, tareas…), crea aquí su
 * archivo (crm.ts, work.ts…) y sustitúyela debajo: no cambia nada en las otras marcas.
 */
export const synapsis: Dataset = {
  ...generico,
  skin: 'synapsis',
  projects: generico.projects.map((p) => (p.id === 'gestion-interna' ? { ...p, summary: 'Ofertas, contratos y facturas de Synapsis.' } : p)),
}
