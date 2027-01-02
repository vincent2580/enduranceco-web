/** La lista del día, de una en una, como en el CRM Broker: realizar la tarea, darla por hecha o posponerla, y pasar a la siguiente. */
import { useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { toast } from '@/components/toast'
import { focusTasks, projectOf } from '@/lib/selectors'
import type { Item } from './tareas'
import { isDueNow, useAcciones } from './acciones'
import { useHub } from './hub'

interface Turno {
  /** La tarea que toca. Sigue siendo ella al terminarla, hasta pasar a la siguiente. */
  ancla: string | null
  hechas: string[]
  /** Se ha pulsado «Realizar tarea» o «Próxima tarea». */
  dentro: boolean
}
const NADA: Turno = { ancla: null, hechas: [], dentro: false }
let turnos: Record<string, Turno> = {}
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => (listeners.add(l), () => listeners.delete(l))
export const resetProxima = () => { turnos = {}; listeners.forEach((l) => l()) }

export function useProxima() {
  const { ds, me, skinId } = useHub()
  const a = useAcciones()
  const go = useNavigate()
  const { pathname } = useLocation()
  const key = `${skinId}:${me.id}`
  const turno = useSyncExternalStore(subscribe, () => turnos[key] ?? NADA)
  const pon = (t: Partial<Turno>) => { turnos = { ...turnos, [key]: { ...(turnos[key] ?? NADA), ...t } }; listeners.forEach((l) => l()) }

  const luego = ds.luego ?? {}
  const focus = focusTasks(ds, me.id).map((t) => a.find(t.id)).filter((i): i is Item => !!i)
  const suyas = a.items.filter((i) => i.from === 'propia' && i.kind !== 'reservado' && i.who.includes(me.id) && !i.done && (isDueNow(i) || luego[i.id]))
  const todas = [...suyas, ...focus.filter((i) => !i.done)]
  const cola = [...todas.filter((i) => !luego[i.id]), ...todas.filter((i) => luego[i.id]).sort((x, y) => luego[x.id].at.localeCompare(luego[y.id].at) || luego[x.id].seq - luego[y.id].seq)]
  const ancla = a.find(turno.ancla)
  const terminada = !!ancla?.done
  const hechas = new Set([...focus.filter((i) => i.done).map((i) => i.id), ...turno.hechas.filter((id) => a.find(id)?.done), ...(terminada ? [ancla!.id] : [])])
  const actual = terminada ? null : (cola.find((i) => i.id === turno.ancla) ?? cola[0] ?? null)

  /** Su ficha: el proyecto, el lead o, si no es de nadie, la lista de tareas. */
  const sitio = (i: Item): string => {
    if (i.projectId) return `/proyectos/${i.projectId}`
    const own = ds.projects.filter((p) => p.orgId && p.orgId === i.orgId)
    const p = own.find((x) => x.status !== 'terminado') ?? own[0]
    return p ? `/proyectos/${p.id}` : i.orgId ? `/leads/${i.orgId}` : '/tareas'
  }
  const aqui = (i: Item) => {
    const org = pathname.startsWith('/proyectos/') ? projectOf(ds, pathname.split('/')[2])?.orgId : undefined
    return pathname === sitio(i) || (!!org && org === i.orgId)
  }
  const abre = (i: Item) => {
    pon({ ancla: i.id, dentro: true, hechas: [...hechas] })
    go(sitio(i))
    scrollTo(0, 0)
  }
  const estado = terminada ? (cola.length ? 'siguiente' : 'fin') : actual && turno.dentro && aqui(actual) ? 'dentro' : 'libre'

  return {
    estado: estado as 'libre' | 'dentro' | 'siguiente' | 'fin',
    actual, siguiente: terminada ? (cola[0] ?? null) : null, turno, pon,
    k: hechas.size + 1, n: hechas.size + cola.length, acabada: !cola.length && hechas.size > 0,
    realizar: () => (actual ? abre(actual) : toast(hechas.size ? 'Has terminado tu lista de hoy' : 'No tienes tareas pendientes')),
    hecho: () => { if (actual) a.toggle(actual) },
    posponer: (day: string, time?: string) => { if (actual) { pon({ ancla: null, hechas: [...hechas] }); a.posponer(actual, day, time) } },
    seguir: () => {
      if (cola[0]) return abre(cola[0])
      pon({ ancla: null, dentro: false, hechas: [...hechas] })
      go('/hoy')
      scrollTo(0, 0)
    },
  }
}
