import { withLastContact } from '../build'
import { RRHH } from '../equipo'
import { facturas, gastos } from '../facturacion'
import { conServicio } from '../servicios'
import type { Dataset } from '../types'
import * as crm from './crm'
import * as slack from './slack'
import * as asistente from './asistente'
import * as team from './team'
import * as work from './work'

const { projects, deals } = conServicio({ projects: team.projects, deals: crm.deals })

export const endurance: Dataset = {
  skin: 'endurance',
  directorIds: ['vincent', 'alejandro'],
  defaultPersonId: 'vincent',
  ...team,
  ...work,
  ...slack,
  ...asistente,
  ...crm,
  projects,
  deals,
  invoices: facturas('endurance', crm.contracts, crm.orgs, projects),
  expenses: gastos(),
  ...RRHH.endurance,
  orgs: withLastContact(crm.orgs, crm.touchpoints),
}
