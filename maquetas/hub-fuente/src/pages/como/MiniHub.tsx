import { cn } from '@/lib/utils'
import { MODULES, type Skin } from '@/skins'
import type { ModuleKey } from '@/data/types'

/** Miniatura del Hub con los colores de un aspecto. Si recibe `modules`, el menú enseña solo los encendidos. */
export function MiniHub({ skin, modules, className }: { skin: Skin; modules?: Record<ModuleKey, boolean>; className?: string }) {
  const c = skin.colors
  const rows = 4 + MODULES.filter((m) => !modules || modules[m.key]).length
  return (
    <div aria-hidden className={cn('flex overflow-hidden', className)} style={{ background: c.ground }}>
      <div className="flex w-[30%] shrink-0 flex-col gap-1.5 p-3" style={{ background: c.sidebar }}>
        <span className="mb-0.5 shrink-0 truncate text-[11px] leading-4 font-semibold text-white" style={{ fontFamily: `'${skin.headingFont}'` }}>{skin.wordmark}</span>
        {Array.from({ length: rows }, (_, i) => (
          <span key={i} className="h-1.5 rounded-full" style={{ width: `${[62, 74, 88, 70, 58, 66, 80, 72, 60, 68, 76][i]}%`, background: i === 0 ? c.signal : 'rgb(255 255 255 / 0.28)' }} />
        ))}
      </div>
      <div className="grid flex-1 grid-cols-[1.6fr_1fr] content-start gap-2 p-3">
        <span className="col-span-2 mb-0.5 h-2.5 w-2/5 rounded-full" style={{ background: c.sidebar, opacity: 0.75 }} />
        <span className="grid gap-1.5 rounded-md bg-white p-2 shadow-sm">
          <span className="flex h-4 items-center rounded-sm px-1.5" style={{ background: `${c.primary}22` }}><span className="h-1.5 w-3/4 rounded-full" style={{ background: c.primary }} /></span>
          <span className="h-1.5 w-11/12 rounded-full bg-black/12" />
          <span className="h-1.5 w-3/4 rounded-full bg-black/12" />
        </span>
        <span className="grid content-start gap-1.5 rounded-md bg-white p-2 shadow-sm">
          <span className="h-1.5 w-full rounded-full bg-black/12" />
          <span className="h-1.5 w-2/3 rounded-full bg-black/12" />
          <span className="h-3 w-3/5 rounded-sm" style={{ background: c.primary }} />
        </span>
        <span className="col-span-2 h-6 rounded-md bg-white shadow-sm" />
      </div>
    </div>
  )
}
