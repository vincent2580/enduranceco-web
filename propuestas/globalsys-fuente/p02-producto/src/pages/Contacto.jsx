import { useEffect, useRef, useState } from 'react'
import { Mail, Phone, X } from 'lucide-react'
import { C, Confirm, Flag, Img, MOD } from '../lib.jsx'

const K = C.contacto
const F = K.formulario

export default function Contacto({ route }) {
  const [mods, setMods] = useState(() => (route.query.modulos || '').split(',').filter((m) => MOD[m]))
  const [val, setVal] = useState(() => ({ perfil: C.perfiles.some((p) => p.id === route.query.perfil) ? route.query.perfil : '' }))
  const [err, setErr] = useState({})
  const [ok, setOk] = useState(false)
  const done = useRef(null)
  const form = useRef(null)
  useEffect(() => { if (ok) { window.scrollTo(0, 0); done.current?.focus({ preventScroll: true }) } }, [ok])

  const check = (c, v = '') => {
    if (c.requerido && !v.trim()) return F.error_requerido
    if (c.tipo === 'email' && v && !/^\S+@\S+\.\S{2,}$/.test(v.trim())) return F.error_email
    return ''
  }
  function submit(e) {
    e.preventDefault()
    const next = {}
    F.campos.forEach((c) => { const m = check(c, val[c.id]); if (m) next[c.id] = m })
    setErr(next)
    const bad = F.campos.find((c) => next[c.id])
    if (bad) {
      const el = form.current.elements[bad.id]
      el?.focus({ preventScroll: true })
      requestAnimationFrame(() => el?.scrollIntoView({ block: 'center' }))
    }
    else setOk(true)
  }
  const field = (c) => {
    const props = {
      id: `f-${c.id}`, name: c.id, className: 'field mt-1.5', value: val[c.id] || '', autoComplete: c.autocomplete, 'aria-required': c.requerido || undefined,
      'aria-invalid': err[c.id] ? 'true' : undefined, 'aria-describedby': err[c.id] ? `e-${c.id}` : undefined,
      onChange: (e) => { setVal({ ...val, [c.id]: e.target.value }); if (err[c.id]) setErr({ ...err, [c.id]: check(c, e.target.value) }) },
    }
    return (
      <div key={c.id} className={c.tipo === 'textarea' ? 'sm:col-span-2' : ''}>
        <label htmlFor={props.id} className="text-[15px] font-semibold text-indigo">{c.etiqueta}{!c.requerido && <span className="font-normal text-muted"> (opcional)</span>}</label>
        {c.tipo === 'select' ? <select {...props}><option value="">Elija una opción</option>{C[c.opciones_de].map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}</select>
          : c.tipo === 'textarea' ? <textarea {...props} rows={4} /> : <input {...props} type={c.tipo} />}
        {err[c.id] && <p id={`e-${c.id}`} className="mt-1 text-[14px] font-medium" style={{ color: 'var(--estado-vencida-text)' }}>{err[c.id]}</p>}
      </div>
    )
  }

  return (
    <section id="contact" className="wrap grid gap-x-16 gap-y-12 py-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:py-14">
      <div>
        {ok ? (
          <div ref={done} tabIndex={-1} className="view-in rounded-[12px] bg-lilac p-6 outline-none lg:p-10">
            <Img name="empty-state" eager sizes="220px" className="fade-edge -ml-4 w-[200px] mix-blend-multiply" />
            <h1 className="h-lg mt-2">Demo: no se ha enviado nada</h1>
            <p className="mt-3 max-w-[54ch] text-[17px]">{F.exito_titulo}. {F.exito_texto}</p>
            <button type="button" onClick={() => setOk(false)} className="btn btn-line mt-6">Volver al formulario</button>
          </div>
        ) : (
          <>
            <h1 className="h-xl">{F.titulo}</h1>
            <p className="mt-3 max-w-[56ch] text-[17px]">{F.texto}</p>
            <form ref={form} noValidate onSubmit={submit} className="mt-7 grid gap-5 sm:grid-cols-2">
              {mods.length > 0 && (
                <fieldset className="min-w-0 rounded-[10px] bg-violet-100 p-4 sm:col-span-2">
                  <legend className="float-left mb-2 w-full text-[15px] font-semibold text-indigo">Módulos que eligió</legend>
                  <ul className="clear-both flex flex-wrap gap-2">
                    {mods.map((m) => <li key={m}><button type="button" onClick={() => setMods(mods.filter((x) => x !== m))} className="inline-flex min-h-11 items-center gap-1.5 rounded-[6px] bg-white px-3 text-[14px] font-medium text-indigo hover:bg-violet-200 sm:min-h-9"><span className="sr-only">Quitar </span>{MOD[m].nombre}<X size={15} aria-hidden="true" /></button></li>)}
                  </ul>
                  <a href="#/modulos" className="link mt-1 text-[15px]">Cambiar la selección</a>
                </fieldset>
              )}
              {F.campos.map(field)}
              <div className="sm:col-span-2">
                <button type="submit" className="btn btn-main w-full sm:w-auto">Solicitar una demo</button>
                <p className="mt-3 text-[14px] text-muted">Formulario de demostración: no envía ni guarda datos.</p>
              </div>
            </form>
          </>
        )}
      </div>
      <aside aria-label="Canales de contacto" className="self-start rounded-[12px] bg-lilac p-6 lg:p-8">
        <h2 className="h-md">También puede escribir o llamar</h2>
        <a href={`mailto:${K.correo}`} className="link mt-3 [overflow-wrap:anywhere]"><Mail size={20} className="shrink-0" aria-hidden="true" />{K.correo}</a>
        {K.oficinas.map((o) => (
          <div key={o.id} className="mt-4 border-t border-indigo-200 pt-4">
            <h3 className="text-[24px]">{o.pais}</h3>
            <p className="mt-1 text-[15px] text-muted">{o.razon_social}<br />{o.direccion}</p>
            <a href={o.tel_href} className="link"><Phone size={18} aria-hidden="true" />{o.confirm ? <Confirm id={o.confirm}>{o.telefono}</Confirm> : o.telefono}</a>{o.confirm && <Flag className="ml-3 text-muted" />}
          </div>
        ))}
        <p className="mt-4 border-t border-indigo-200 pt-4 text-[15px] text-muted"><Confirm id={K.horario.confirm}>{K.horario.texto}</Confirm>. <Confirm id={K.redes.confirm}>{K.redes.texto}</Confirm>.</p>
      </aside>
    </section>
  )
}
