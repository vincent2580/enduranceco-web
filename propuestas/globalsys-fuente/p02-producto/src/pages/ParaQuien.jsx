import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { C, Confirm, Flag, Icon, Img, MOD } from '../lib.jsx'
import { ClosingCta } from './Home.jsx'

export default function ParaQuien({ route }) {
  const id = route.parts[1]
  useEffect(() => {
    if (!id) return
    const jump = () => document.getElementById(`perfil-${id}`)?.scrollIntoView({ block: 'start' })
    jump()
    document.fonts?.ready.then(jump)
  }, [id])
  return (
    <>
      <section id="top" className="bg-sky">
        <div className="wrap grid items-end gap-x-12 gap-y-5 py-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:py-14">
          <h1 className="h-xl max-w-[18ch]">Un sistema para cada forma de trabajar</h1>
          <div>
            <p className="max-w-[50ch] text-[17px] text-indigo">Busque su caso: qué le quita tiempo hoy y qué cambia con Runner.</p>
            <a data-main-cta href="#/contacto" className="btn btn-main mt-4">Solicitar una demo</a>
          </div>
        </div>
      </section>
      <nav aria-label="Perfiles" className="bg-indigo text-white">
        <ul className="on-dark wrap grid sm:grid-cols-3">
          {C.perfiles.map((p) => <li key={p.id} className="border-b border-indigo-300 last:border-0 sm:border-0"><a href={`#/para-quien/${p.id}`} className="flex min-h-14 items-center gap-3 py-2 font-semibold hover:text-sky"><Icon name={p.icono} size={22} className="text-sky" />{p.nombre}</a></li>)}
        </ul>
      </nav>
      {C.perfiles.map((p, i) => (
        <section key={p.id} id={`perfil-${p.id}`} className={`scroll-mt-0 py-12 lg:py-20 ${i % 2 ? 'bg-lilac' : ''}`}>
          <div className="wrap grid gap-x-14 gap-y-7 lg:grid-cols-[380px_minmax(0,1fr)]">
            <div className="grid grid-cols-[112px_1fr] items-center gap-4 lg:block">
              <Img name={p.imagen} sizes="(min-width: 1024px) 380px, 112px" className="aspect-square w-full rounded-[12px] bg-violet object-cover" />
              <p className="text-[17px] font-semibold text-violet lg:mt-4">{p.confirm ? <Confirm id={p.confirm}>{p.nombre} <Flag /></Confirm> : p.nombre}</p>
            </div>
            <div>
              <h2 className="h-lg max-w-[24ch]">{p.titular}</h2>
              <p className="mt-3 max-w-[62ch] text-[17px]">{p.texto}</p>
              <table className="mt-7 w-full border-collapse text-left">
                <thead><tr className="border-b border-indigo-200 text-[15px]"><th className="w-1/2 pb-2 pr-4 font-semibold text-muted">Hoy</th><th className="w-1/2 pb-2 pl-4 font-semibold text-violet">Con Runner</th></tr></thead>
                <tbody>{p.dolores.map((d, k) => <tr key={d} className="border-b border-line align-top"><td className="py-3.5 pr-4 leading-snug text-muted">{d}</td><td className="border-l-[3px] border-sky py-3.5 pl-4 font-semibold leading-snug text-indigo">{p.resultados[k]}</td></tr>)}</tbody>
              </table>
              <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2.5 text-[15px]">{p.modulos.map((m) => <li key={m} className="flex items-center gap-2"><Icon name={MOD[m].icono} size={18} className="text-violet" />{MOD[m].nombre}</li>)}</ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
                <a href={`#/modulos?plan=${p.plan}`} className="btn btn-line">Armar su solución</a>
                <a href={`#/contacto?perfil=${p.id}`} className="link">Solicitar una demo<ArrowRight size={18} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
        </section>
      ))}
      <ClosingCta />
    </>
  )
}
