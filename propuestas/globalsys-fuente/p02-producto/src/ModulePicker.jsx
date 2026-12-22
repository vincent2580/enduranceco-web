import { Check } from 'lucide-react'
import { C, Confirm, Flag, Icon, MOD, PLAN_MODULES, useStore } from './lib.jsx'

const same = (set, list) => set.size === list.length && list.every((x) => set.has(x))

/* Toggle modules on the left; the product's own menu is assembled on the right. No prices anywhere. */
export default function ModulePicker() {
  const { picked, setPicked, toggle } = useStore()
  const chosen = C.modulos.filter((m) => picked.has(m.id))
  const n = chosen.length
  const plan = C.planes.items.find((p) => same(picked, PLAN_MODULES[p.id]))
  const to = `#/contacto${n ? `?modulos=${chosen.map((m) => m.id).join(',')}` : ''}`

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
      <div>
        <Confirm id="planes" as="p" className="w-fit text-[15px] font-semibold">Empiece con un punto de partida <Flag className="ml-1 text-muted" /></Confirm>
        <div role="group" aria-label="Puntos de partida" className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
          {C.planes.items.map((p) => {
            const on = plan?.id === p.id
            return (
              <button key={p.id} type="button" aria-pressed={on} onClick={() => setPicked(new Set(PLAN_MODULES[p.id]))}
                className={`flex flex-col justify-start rounded-[8px] border-[1.5px] px-3 py-3 text-left transition-colors sm:px-4 ${on ? 'border-indigo bg-indigo text-white' : 'border-indigo-200 bg-white hover:border-violet'}`}>
                <span className="block font-display text-[21px] font-bold leading-none sm:text-[24px]">{p.nombre}</span>
                <span className={`mt-1.5 hidden text-[14px] leading-snug sm:block ${on ? 'text-indigo-100' : 'text-muted'}`}>{p.texto}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-7 text-[15px] font-semibold">Agregue o quite módulos</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:gap-x-3">
          {C.modulos.map((m) => {
            const on = picked.has(m.id)
            return (
              <li key={m.id} className="flex">
                <button type="button" role="switch" aria-checked={on} onClick={() => toggle(m.id)}
                  className={`flex min-h-14 w-full items-center gap-2.5 rounded-[8px] border-[1.5px] px-2.5 py-2 text-left transition-colors sm:gap-3 sm:px-3.5 ${on ? 'border-violet bg-violet-100' : 'border-line bg-white hover:border-indigo-300'}`}>
                  <Icon name={m.icono} size={22} className={`hidden sm:block ${on ? 'text-violet' : 'text-muted'}`} />
                  <span className="min-w-0 flex-1 leading-snug">
                    <span className="block text-[14px] font-semibold text-indigo sm:text-[15px]">{m.nombre}</span>
                    <span className="hidden text-[13px] text-muted sm:block">{m.corto}</span>
                  </span>
                  <span className={`grid size-5 shrink-0 place-items-center rounded-[4px] border-[1.5px] ${on ? 'border-violet bg-violet text-white' : 'border-indigo-300 bg-white text-white'}`} aria-hidden="true">{on && <Check size={14} strokeWidth={3} />}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="on-dark flex flex-col self-start rounded-[12px] bg-indigo p-5 text-white shadow-[var(--shadow-xl)] lg:sticky lg:min-h-[640px]" style={{ top: 'calc(var(--hdr) + var(--proposal-chrome-h, 0px) + 16px)' }}>
        <p className="flex items-baseline justify-between"><span className="font-display text-[28px] font-bold leading-none">Su Runner</span><span className="text-[14px] text-sky-300" aria-live="polite">{n === 1 ? '1 módulo' : `${n} módulos`}</span></p>
        <ul className="my-4 grid flex-1 content-start gap-x-3 border-t border-indigo-300 pt-3 sm:grid-cols-2 lg:grid-cols-1">
          {chosen.map((m) => <li key={m.id} className="slot-in flex min-h-[31px] items-center gap-3 rounded-[6px] text-[15px] font-medium"><Icon name={m.icono} size={18} className="text-sky" />{m.nombre}</li>)}
          {n === 0 && <li className="py-6 text-[15px] text-indigo-100">Elija al menos un módulo para ver cómo quedaría su menú.</li>}
        </ul>
        <a href={to} className="btn btn-main w-full">Solicitar una demo</a>
        <p className="mt-3 text-[13px] leading-snug text-indigo-100">Su selección pasa al formulario. {C.planes.nota}</p>
      </div>
    </div>
  )
}
export const moduleNames = (ids) => ids.filter((i) => MOD[i]).map((i) => MOD[i].nombre)
