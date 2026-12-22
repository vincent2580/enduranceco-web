import { useEffect, useState } from 'react'

/** Marca un bloque de la pantalla y oscurece el resto. No recibe clics: la pantalla se puede usar durante la visita. */
export function Foco({ target }: { target: string }) {
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  useEffect(() => {
    let frame = 0
    let last = ''
    let moved = false
    const follow = () => {
      const el = document.querySelector<HTMLElement>(target)
      if (el) {
        if (!moved) {
          moved = true
          // El bloque queda bajo la barra de arriba, lejos de la tarjeta de la visita.
          const top = el.getBoundingClientRect().top + scrollY - 128
          if (top > 80) scrollTo(0, top)
        }
        const r = el.getBoundingClientRect()
        const next = { top: r.top - 6, left: r.left - 6, width: r.width + 12, height: r.height + 12 }
        const id = Object.values(next).map(Math.round).join()
        if (id !== last) {
          last = id
          setBox(next)
        }
      }
      frame = requestAnimationFrame(follow)
    }
    // Primero se cambia de pantalla; después se busca el bloque.
    const wait = setTimeout(follow, 80)
    return () => {
      clearTimeout(wait)
      cancelAnimationFrame(frame)
    }
  }, [target])
  return box && <div aria-hidden data-visita-marco className="pointer-events-none fixed z-[74] rounded-2xl ring-2 ring-signal" style={{ ...box, boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.42)' }} />
}
