import { Check, Compass, CalendarDays, Hash, Megaphone, Receipt, RotateCcw, Route, Sparkles, UserPlus, Users, Workflow } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { IA } from '@/nombre-asistente'
import { useTour } from '@/tour/Tour'
import { Avatar, PageHeader } from '@/components/shared'
import { Button, Card, CardHeader, Dialog, Picker, Switch } from '@/components/ui'
import type { ModuleKey } from '@/data/types'
import { plural } from '@/lib/format'
import { team } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { MODULES, SKIN_ORDER, SKINS } from '@/skins'
import { useHub } from '@/state/hub'
import { MiniHub } from './como/MiniHub'

const ICON: Record<ModuleKey, typeof Hash> = { direccion: Compass, calendario: CalendarDays, slack: Hash, clientes: Users, leads: UserPlus, trafico: Megaphone, facturacion: Receipt, asistente: Sparkles }

export default function Ajustes() {
  const { ds, me, skin, skinId, modules, actions, actionCount } = useHub()
  const tour = useTour()
  const [ask, setAsk] = useState(false)
  const on = MODULES.filter((m) => modules[m.key])
  return (
    <>
      <PageHeader title="Ajustes" text="Cambia la empresa, los módulos y la persona. No se guarda nada: al recargar la página, la demo empieza de cero." />

      <section aria-labelledby="aspecto">
        <h2 id="aspecto" className="text-lg">Empresa y aspecto</h2>
        <div role="radiogroup" aria-labelledby="aspecto" className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          {SKIN_ORDER.map((id) => {
            const s = SKINS[id]
            const active = id === skinId
            return (
              <button key={id} type="button" role="radio" aria-checked={active} onClick={() => actions.setSkin(id)} className={cn('overflow-hidden rounded-xl border bg-card text-left shadow-card transition-colors', active ? 'border-primary ring-2 ring-primary' : 'hover:border-input')}>
                <MiniHub skin={s} modules={modules} className="h-32 border-b sm:h-36" />
                <span className="flex items-start justify-between gap-2 px-4 py-3">
                  <span><span className="block font-medium">{s.company}</span><span className="block text-[13px] text-muted-foreground">{s.tagline}</span></span>
                  {active && <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check size={13} strokeWidth={3} aria-hidden /></span>}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardHeader title="Módulos" text="Al apagar uno, desaparece del menú al momento." />
          <ul className="divide-y border-t">
            {MODULES.map((m) => {
              const Icon = ICON[m.key]
              return (
                <li key={m.key} className="flex items-center gap-3.5 px-5 py-3.5">
                  <Icon size={18} className={modules[m.key] ? 'shrink-0 text-primary' : 'shrink-0 text-muted-foreground'} aria-hidden />
                  <label htmlFor={`mod-${m.key}`} className="min-w-0 flex-1 cursor-pointer">
                    <span className="block font-medium">{m.key === 'direccion' ? skin.directorLabel : m.label}</span>
                    <span className="block text-[13px] text-muted-foreground">{m.about}</span>
                  </label>
                  <Switch id={`mod-${m.key}`} checked={modules[m.key]} onCheckedChange={(v) => actions.setModule(m.key, v)} />
                </li>
              )
            })}
          </ul>
          <p className="border-t px-5 py-3 text-[13px] text-muted-foreground">Hoy, Dashboard, Tareas, Clientes y proyectos, y Equipo están siempre.</p>
        </Card>

        <div className="grid min-w-0 grid-cols-1 gap-5">
          <section aria-labelledby="venderia" className="on-dark rounded-xl bg-sidebar p-5 text-sidebar-foreground">
            <h2 id="venderia" className="text-base">Así se vendería</h2>
            <p className="mt-1.5 text-sm text-sidebar-muted">La misma aplicación, con tu marca y los módulos que necesitas.</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-sidebar-muted">Marca</dt><dd className="font-medium">{skin.company}</dd></div>
              <div><dt className="text-sidebar-muted">Siempre incluido</dt><dd className="font-medium">Hoy, Dashboard, Tareas, Clientes y proyectos, Equipo</dd></div>
              <div><dt className="text-sidebar-muted">Módulos elegidos ({on.length} de {MODULES.length})</dt><dd className="font-medium">{on.length ? on.map((m) => (m.key === 'direccion' ? skin.directorLabel : m.label)).join(', ') : 'Ninguno'}</dd></div>
            </dl>
          </section>

          <Card>
            <CardHeader title="Conocer la demo" />
            <div className="flex flex-wrap gap-2 px-5 pb-5">
              <Button variant="outline" onClick={tour.start}><Route size={15} aria-hidden />Visita guiada</Button>
              <Button variant="outline" asChild><Link to="/como-funciona"><Workflow size={15} aria-hidden />Cómo funciona</Link></Button>
              {modules.asistente && <Button variant="outline" asChild><Link to="/asistente"><Sparkles size={15} aria-hidden />{IA.El} propone</Link></Button>}
            </div>
          </Card>

          <Card>
            <CardHeader title="Ver como" text={`Persona con la que se abre ${skin.company}`} />
            <div className="px-5 pb-5">
              <Picker label="Ver como" value={me.id} onChange={actions.setPerson} options={team(ds).map((p) => ({ value: p.id, label: p.name, hint: p.role, icon: <Avatar person={p} size={24} /> }))} className="h-10 w-full [&>svg]:ml-auto" />
            </div>
          </Card>

          <Card>
            <CardHeader title="Restablecer la demo" text={actionCount ? `Llevas ${plural(actionCount, 'cambio simulado', 'cambios simulados')} en ${skin.company}.` : 'Aún no has cambiado nada.'} />
            <div className="px-5 pb-5"><Button variant="danger" onClick={() => setAsk(true)}><RotateCcw size={15} aria-hidden />Restablecer demo</Button></div>
          </Card>
        </div>
      </div>

      <Dialog open={ask} onOpenChange={setAsk} title="¿Restablecer la demo?" text="Se borran los mensajes, tareas y decisiones simuladas de las dos empresas. Los módulos vuelven a estar todos encendidos.">
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setAsk(false)}>Cancelar</Button>
          <Button onClick={() => { actions.reset(); setAsk(false) }}>Restablecer</Button>
        </div>
      </Dialog>
    </>
  )
}
