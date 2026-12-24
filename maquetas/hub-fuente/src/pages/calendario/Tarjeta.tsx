import { ArrowRight, Briefcase, Clock, X } from 'lucide-react'
import { Link } from 'react-router'
import { type Sitio, Linea, Ventana } from '@/components/acciones/Ventana'
import { Button } from '@/components/ui'
import { capital } from '@/lib/format'
import { cn } from '@/lib/utils'
import { calOf, type Ev, whenText } from './util'

/** Hitos y publicaciones: se ven aquí y se cambian en su pantalla. Las tareas y las acciones abren su propia tarjeta. */
export function Tarjeta({ ev, sitio, onClose }: { ev: Ev; sitio: Sitio; onClose: () => void }) {
  return (
    <Ventana label={ev.title} at={sitio} onClose={onClose} className="md:w-[24rem]">
      <div className="p-4">
        <div className="flex items-center">
          <span className="mr-auto flex items-center gap-2 text-[13px] font-medium text-soft"><span aria-hidden className={cn('size-2.5 rounded-full', calOf(ev.cal).dot)} />{calOf(ev.cal).one}</span>
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label="Cerrar" onClick={onClose}><X size={17} /></Button>
        </div>
        <h2 className="mt-1.5 text-xl">{ev.title}</h2>
        <div className="mt-2 grid text-sm [&>div>div]:py-2">
          <Linea icon={<Clock size={17} />}>{capital(whenText(ev))}</Linea>
          <Linea icon={<Briefcase size={17} />}>{ev.from}</Linea>
        </div>
        <Button asChild className="mt-3 w-full"><Link to={ev.go!}>{ev.cal === 'hito' ? 'Abrir el proyecto' : 'Abrir en Tráfico'}<ArrowRight size={15} aria-hidden /></Link></Button>
      </div>
    </Ventana>
  )
}
