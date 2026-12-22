import type { Health } from '@/data/types'

/** Orden de atención: lo que va peor, primero. */
export const HEALTH_ORDER: Record<Health, number> = { rojo: 0, ambar: 1, verde: 2 }
