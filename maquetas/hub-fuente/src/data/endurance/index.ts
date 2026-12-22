import { withLastContact } from '../build'
import type { Dataset } from '../types'
import * as crm from './crm'
import * as slack from './slack'
import * as asistente from './asistente'
import * as team from './team'
import * as work from './work'

export const endurance: Dataset = {
  skin: 'endurance',
  directorIds: ['vincent', 'alejandro'],
  defaultPersonId: 'vincent',
  ...team,
  ...work,
  ...slack,
  ...asistente,
  ...crm,
  orgs: withLastContact(crm.orgs, crm.touchpoints),
}
