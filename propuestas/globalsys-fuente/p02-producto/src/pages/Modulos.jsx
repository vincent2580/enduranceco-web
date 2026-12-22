import { useEffect } from 'react'
import { PLAN_MODULES, useStore } from '../lib.jsx'
import ModulePicker from '../ModulePicker.jsx'

export default function Modulos({ route }) {
  const { setPicked } = useStore()
  const plan = route.query.plan
  useEffect(() => { if (PLAN_MODULES[plan]) setPicked(new Set(PLAN_MODULES[plan])) }, [plan, setPicked])
  return (
    <section className="bg-lilac pb-16 pt-9 lg:pb-24 lg:pt-14">
      <div className="wrap">
        <h1 className="h-xl" id="top">Arme su solución por módulos</h1>
        <p className="mb-8 mt-3 max-w-[62ch] text-[17px] text-muted">Elija lo que necesita hoy y vea cómo quedaría el menú de su sistema. Al final, solicite una demo con su selección.</p>
        <ModulePicker />
      </div>
    </section>
  )
}
