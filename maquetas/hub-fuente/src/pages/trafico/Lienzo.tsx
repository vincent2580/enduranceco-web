import { type KeyboardEvent, type PointerEvent, useRef } from 'react'
import { type Format, FORMATS, type Media, type Scene } from '@/data/trafico'
import { cn } from '@/lib/utils'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const SIZE = { s: 5.2, m: 6.8, l: 9 }
/** Textos y foto de una escena. El texto se arrastra con el ratón o el dedo, o se mueve con las flechas. */
export function Lienzo({ scene, media, format, onMove, playing = false, className }: { scene: Scene; media?: Media; format: Format; onMove?: (x: number, y: number) => void; playing?: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const place = (x: number, y: number) => onMove?.(Math.round(clamp(x, 15, 85)), Math.round(clamp(y, 8, 92)))
  const at = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (!onMove) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = at(e)
    drag.current = { dx: p.x - scene.x, dy: p.y - scene.y }
  }
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const p = at(e)
    place(p.x - drag.current.dx, p.y - drag.current.dy)
  }
  const key = (e: KeyboardEvent) => {
    const d = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key]
    if (!d || !onMove) return
    e.preventDefault()
    place(scene.x + d[0], scene.y + d[1])
  }
  const stop = () => { drag.current = null }
  // El tamaño de la letra sigue al ancho del lienzo (cqw), menos en horizontal, que es mucho más ancho.
  const k = format === 'horizontal' ? 0.62 : 1
  return (
    <div ref={box} className={cn('relative overflow-hidden rounded-xl bg-sidebar select-none', className)} style={{ aspectRatio: FORMATS[format].ratio, containerType: 'inline-size' }}>
      {media && (media.video ? (
        <video key={media.src} src={media.src} muted loop playsInline autoPlay={playing} className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${scene.frame}% 50%` }} />
      ) : (
        <img src={media.src} alt={media.name} draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${scene.frame}% 50%` }} />
      ))}
      <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(rgb(11 18 32 / 0.25), rgb(11 18 32 / 0.1) 40%, rgb(11 18 32 / 0.5))' }} />
      {scene.text && (
        <div
          {...(onMove ? { role: 'button', tabIndex: 0, 'aria-label': `Texto en pantalla: ${scene.text}. Muévelo con las flechas.` } : {})}
          onPointerDown={down} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onKeyDown={key}
          className={cn('font-heading absolute w-max max-w-[86%] -translate-x-1/2 -translate-y-1/2 text-center leading-[1.15] font-semibold text-balance', onMove && 'cursor-move touch-none outline-1 outline-offset-4 outline-white/60 outline-dashed', scene.style === 'limpio' ? 'text-white' : scene.style === 'franja' ? 'rounded-md bg-sidebar/85 px-[0.6em] py-[0.35em] text-white' : 'rounded-md bg-signal px-[0.6em] py-[0.35em] text-sidebar')}
          style={{ left: `${scene.x}%`, top: `${scene.y}%`, fontSize: `${SIZE[scene.size] * k}cqw`, textShadow: scene.style === 'limpio' ? '0 2px 14px rgb(11 18 32 / 0.75)' : undefined }}
        >
          {scene.text}
        </div>
      )}
    </div>
  )
}
