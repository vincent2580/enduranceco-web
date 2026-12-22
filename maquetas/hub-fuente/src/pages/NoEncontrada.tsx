import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui'

export default function NoEncontrada() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-2xl">Esta pantalla no existe</h1>
      <p className="mt-2 text-soft">No hay nada en <span className="font-mono text-sm break-all">{pathname}</span>. Puede que el enlace sea antiguo.</p>
      <Button asChild className="mt-6"><Link to="/hoy">Volver a Hoy</Link></Button>
    </div>
  )
}
