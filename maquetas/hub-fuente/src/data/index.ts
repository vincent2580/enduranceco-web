import { endurance } from './endurance'
import { generico } from './generico'
import { synapsis } from './synapsis'
import type { Dataset, SkinId } from './types'

/** Datos de partida de cada aspecto. Las pantallas NO los leen de aquí: usan `useHub().ds`, que ya lleva los cambios simulados. */
export const DATASETS: Record<SkinId, Dataset> = { endurance, generico, synapsis }
