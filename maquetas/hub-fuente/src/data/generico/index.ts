import { withLastContact } from '../build'
import type { Dataset } from '../types'
import * as crm from './crm'
import * as slack from './slack'
import * as asistente from './asistente'
import * as team from './team'
import * as work from './work'

export const generico: Dataset = {
  skin: 'generico',
  directorIds: ['laura'],
  defaultPersonId: 'laura',
  ...team,
  ...work,
  ...slack,
  ...asistente,
  ...crm,
  orgs: withLastContact(crm.orgs, crm.touchpoints),
}
