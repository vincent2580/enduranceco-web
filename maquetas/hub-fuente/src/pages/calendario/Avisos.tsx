import { useEffect, useRef } from 'react'
import { toast } from '@/components/toast'
import { hhmm, MIN, useEvents } from './util'
import { useHub } from '@/state/hub'

/** Avisa de lo que llega, desde cualquier pantalla. */
export function AvisosCalendario() {
  const { me } = useHub()
  const evs = useEvents()
  const ref = useRef({ evs, me })
  ref.current = { evs, me }
  const seen = useRef(new Set<string>())
  useEffect(() => {
    let before = Date.now()
    const t = setInterval(() => {
      const now = Date.now()
      for (const e of ref.current.evs) if (e.item && e.at !== null && e.who.includes(ref.current.me.id) && e.item.responses?.[ref.current.me.id] !== 'no') for (const m of e.item.notify ?? []) {
        const when = e.at - m * MIN, k = `${e.id}-${e.at}-${m}`
        if (when > before - 1000 && when <= now && !seen.current.has(k)) { seen.current.add(k); toast(m ? `Empieza a las ${hhmm(e.at)}` : 'Empieza ahora', { detail: e.title }) }
      }
      before = now
    }, 5000)
    return () => clearInterval(t)
  }, [])
  return null
}
