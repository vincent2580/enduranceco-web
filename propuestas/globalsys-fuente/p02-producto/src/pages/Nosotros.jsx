import { C, Confirm, Flag, Icon, Img } from '../lib.jsx'
import { ClosingCta } from './Home.jsx'

const E = C.empresa

export default function Nosotros() {
  const groups = [...new Set(C.clientes.items.map((c) => c.tipo))]
  const plural = { 'Sociedad de corretaje': 'Sociedades de corretaje', 'Cooperativa de seguros': 'Cooperativas de seguros', 'Por confirmar': 'Otros' }
  return (
    <>
      <section id="top" className="bg-lilac">
        <div className="wrap py-9 lg:py-16">
          <h1 className="h-xl max-w-[20ch]">Una casa de software nacida en los seguros</h1>
          <div className="mt-6 grid gap-x-14 gap-y-4 text-[17px] lg:grid-cols-2">
            <p>{E.resumen}</p>
            <p>{E.origen}</p>
          </div>
          <a data-main-cta href="#/contacto" className="btn btn-main mt-7">Solicitar una demo</a>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <h2 className="sr-only">GlobalSys en cifras</h2>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {E.cifras.map((f) => (
            <Confirm key={f.id} id={f.confirm} as="div" className="flex flex-col-reverse justify-end border-t-[3px] border-sky pt-4">
              <dt className="mt-1.5 text-[15px] leading-snug text-muted">{f.etiqueta} <Flag /></dt>
              <dd className="font-display text-[44px] font-bold leading-none text-indigo lg:text-[60px]">{f.prefijo}{f.valor}{f.sufijo}</dd>
            </Confirm>
          ))}
        </dl>
        <div className="mt-14 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div><h2 className="h-md">Misión</h2><p className="mt-2 max-w-[62ch]">{E.mision}</p></div>
          <div><h2 className="h-md">Visión</h2><p className="mt-2 max-w-[62ch]">{E.vision}</p></div>
        </div>
        <h2 className="h-md mt-10">Valores</h2>
        <ul className="mt-3 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">{E.valores.map((v) => <li key={v} className="border-b border-line py-3 font-medium text-indigo">{v}</li>)}</ul>
      </section>

      <section className="on-dark bg-indigo text-white">
        <div className="wrap grid items-center gap-x-14 gap-y-8 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:py-20">
          <div>
            <h2 className="h-lg !text-white">Desarrollo a medida y fábrica de software</h2>
            <p className="mt-3 max-w-[54ch] text-[17px] text-indigo-100">{C.sitio.tambien.texto}</p>
          </div>
          <Img name="scene-fabrica" sizes="(min-width: 1024px) 640px, 92vw" className="w-full rounded-[12px] bg-violet" />
          <ul className="grid gap-x-10 border-t border-indigo-300 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3">
            {C.servicios.map((s) => (
              <li key={s.id} className="flex gap-4 border-b border-indigo-300 py-5">
                <Icon name={s.icono} size={24} className="mt-0.5 text-sky" />
                <span><b className="block text-[17px] font-semibold">{s.confirm ? <Confirm id={s.confirm}>{s.nombre} <Flag /></Confirm> : s.nombre}</b><span className="mt-1 block text-[15px] leading-snug text-indigo-100">{s.texto}</span></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-14 lg:py-20">
        <h2 className="h-lg">{C.clientes.titulo}</h2>
        <Confirm id="clientes" as="p" className="mt-2 w-fit text-muted">{C.clientes.nota} <Flag /></Confirm>
        <div className="mt-8 space-y-8">
          {groups.map((g) => (
            <div key={g} className="grid gap-x-10 gap-y-3 border-t border-indigo-200 pt-4 lg:grid-cols-[260px_minmax(0,1fr)]">
              <h3 className="text-[22px]">{plural[g] || g}</h3>
              <ul className={`flex flex-wrap gap-x-8 gap-y-1.5 font-display font-semibold leading-tight text-violet ${g === 'Sociedad de corretaje' ? 'text-[26px]' : 'text-[20px]'}`}>{C.clientes.items.filter((c) => c.tipo === g).map((c) => <li key={c.id}>{c.nombre}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-lilac py-14 lg:py-20">
        <div className="wrap">
          <h2 className="h-lg">Proyectos realizados</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-6 lg:grid-cols-3">
            {C.casos.map((c) => <li key={c.id} className="border-t-[3px] border-violet pt-4"><h3 className="text-[24px]">{c.confirm ? <Confirm id={c.confirm}>{c.titulo}</Confirm> : c.titulo}</h3><p className="mt-2 text-muted">{c.texto}</p></li>)}
          </ul>
        </div>
      </section>
      <ClosingCta />
    </>
  )
}
