import { useEffect } from 'react'
import { C, go, useStore } from '../lib.jsx'
import AppMock, { TABS } from '../demo/AppMock.jsx'

const G = C.demo.guion
const VIEW = { renovaciones: 'renovaciones', polizas: 'cartera', resumen: 'agenda' }
const stepUrl = (n) => `/demo/${VIEW[G.pasos[n - 1].vista]}?paso=${n}`

export default function Demo({ route }) {
  const { remind } = useStore()
  const tab = TABS.some((t) => t.id === route.parts[1]) ? route.parts[1] : 'cartera'
  const n = Math.min(G.pasos.length, Math.max(0, parseInt(route.query.paso, 10) || 0))
  const step = n ? G.pasos[n - 1] : null
  const last = n === G.pasos.length
  const focus = n && !last ? G.poliza : route.query.p || null

  /* The last step shows the record, even when the visitor skipped the send button */
  useEffect(() => { if (last) remind(C.demo.polizas.find((p) => p.id === G.poliza), true) }, [last]) // eslint-disable-line

  return (
    <>
      <section id="top" className="bg-sky-300">
        <div className="mx-auto grid max-w-[1560px] gap-4 px-4 py-5 lg:h-[max(640px,calc(100dvh-var(--hdr)-var(--proposal-chrome-h,0px)))] lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6 lg:px-6">
          <div className="flex min-h-0 flex-col">
            <h1 className="text-[32px] lg:text-[38px]">Pruebe Runner</h1>
            <p className="mt-2 text-[15px] leading-snug text-indigo">Explore las secciones con libertad o siga el recorrido: {G.titulo.charAt(0).toLowerCase() + G.titulo.slice(1)}.</p>

            <ol className="mt-5 hidden lg:block">
              {G.pasos.map((s, i) => {
                const on = i + 1 === n
                return (
                  <li key={s.id} className="relative pb-1.5">
                    {i < G.pasos.length - 1 && <span className="absolute bottom-0 left-[27px] top-10 w-0.5 bg-indigo-300" aria-hidden="true" />}
                    <a href={`#${stepUrl(i + 1)}`} aria-current={on ? 'step' : undefined} className={`relative flex gap-3 rounded-[8px] p-3 ${on ? 'bg-white' : 'hover:bg-sky-200'}`}>
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full font-display text-[19px] font-bold ${i + 1 <= n ? 'bg-indigo text-white' : 'bg-sky-100 text-indigo'}`}>{i + 1}</span>
                      <span className="pt-1 text-[15px] leading-snug"><b className="block font-semibold text-indigo">{s.titulo}</b>{on && <span className="mt-1 block">{s.texto}</span>}</span>
                    </a>
                  </li>
                )
              })}
            </ol>
            <div className="hidden pt-3 lg:block">
              {!last ? <button type="button" onClick={() => go(stepUrl(n + 1))} className="btn w-full bg-indigo text-white hover:bg-violet">{n ? 'Siguiente paso' : 'Empezar el recorrido'}</button>
                : <p className="px-1 font-medium text-indigo">{G.final}</p>}
            </div>
            <a data-main-cta href="#/contacto" className="btn btn-main mt-4 w-full lg:mt-auto">Solicitar una demo</a>
          </div>

          {/* Phones: one compact step card that stays in view above the product */}
          <div className="sticky z-30 flex items-center gap-3 rounded-[10px] bg-white p-3 shadow-[var(--shadow-lg)] lg:hidden" style={{ top: 'calc(var(--hdr) + 6px)' }} aria-live="polite">
            <p className="min-w-0 flex-1 text-[14px] leading-snug"><b className="block font-semibold text-indigo">{step ? `Paso ${n} de ${G.pasos.length}: ${step.titulo}` : 'Recorrido guiado'}</b>{step ? step.texto : `${G.titulo}.`}</p>
            <button type="button" onClick={() => go(last ? '/demo/cartera' : stepUrl(n + 1))} className="ui-btn">{last ? 'Terminar' : n ? 'Siguiente' : 'Empezar'}</button>
          </div>

          <AppMock tab={tab} focus={focus} onTab={(t, p) => go(`/demo/${t}${p ? `?p=${p}` : ''}`)} className="lg:h-full lg:min-h-0" />
        </div>
      </section>
    </>
  )
}
