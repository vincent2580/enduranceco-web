import { IA } from '@/nombre-asistente'
import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/shared'
import { Button, Card } from '@/components/ui'
import type { SkinId } from '@/data/types'
import { SKINS } from '@/skins'
import { useHub } from '@/state/hub'
import { useTour } from '@/tour/Tour'
import { Flujo } from './como/Flujo'
import { MiniHub } from './como/MiniHub'

/** Qué se ve aquí y qué haría falta para usarlo con datos propios. */
const NEEDS: { piece: string; here: string; need: string }[] = [
  { piece: 'Proyectos y tareas', here: 'Fichas, tablero e historial con datos inventados', need: 'Conectar la herramienta de tareas o empezar una lista nueva' },
  { piece: 'Slack', here: 'Leer, escribir y crear tareas, todo simulado', need: 'Permiso del espacio de Slack' },
  { piece: 'Clientes', here: 'Organizaciones, negocios y contratos inventados', need: 'Importar la lista de clientes y contratos' },
  { piece: `${IA.El} propone`, here: 'Ocho propuestas de ejemplo', need: 'Acceso al correo, el calendario y las actas' },
  { piece: 'Cabina de dirección', here: 'Decisiones, agenda, dinero y ayudas', need: 'Decidir quién dirige y quién ve el dinero' },
  { piece: 'Modo foco', here: 'Una tarea, su lista y un reloj', need: 'Permiso para silenciar Slack' },
  { piece: 'Marca', here: 'Nombre, colores y letra de cada empresa', need: 'Logo y colores' },
]

const USES: { skin: SkinId; title: string; text: string; points: string[] }[] = [
  { skin: 'endurance', title: 'Endurance, para sus clientes', text: 'Vincent y Alejandro llevan formaciones y propuestas.', points: ['Clientes, contratos y avisos', 'Qué sesión toca y quién la da', 'Propuestas que esperan respuesta'] },
  { skin: 'generico', title: 'Producto para vender', text: 'Otra empresa lo usa con su marca.', points: ['Su logo, sus colores, sus datos', 'Solo los módulos que necesita', 'La misma aplicación por debajo'] },
  { skin: 'synapsis', title: 'CRM para Synapsis', text: 'La base sobre la que se prepara su CRM.', points: ['Clientes, negocios y contratos', 'Tareas y agenda del equipo', 'Datos de ejemplo, por adaptar'] },
]

export default function ComoFunciona() {
  const { actions, skinId, skin } = useHub()
  // Endurance ve todos los usos; las demás marcas, solo el suyo.
  const uses = USES.filter((u) => u.skin === skinId || skinId === 'endurance')
  const tour = useTour()
  const go = useNavigate()
  const see = (skin: SkinId) => {
    actions.setSkin(skin)
    go('/hoy')
  }
  return (
    <>
      <PageHeader title="Cómo funciona" text={`${IA.El} lee lo que ya usa el equipo y propone cambios. Una persona los aprueba y cada uno ve su parte en el Hub.`} actions={<Button variant="outline" onClick={tour.start}>Empezar la visita guiada</Button>} />
      <Flujo />

      <section aria-labelledby="falta" className="mt-14">
        <h2 id="falta" className="text-xl">Qué se ve aquí y qué hace falta para usarlo</h2>
        <p className="mt-1 text-soft">Todo lo que ves es una maqueta. Esto es lo que necesitaría {skin.company} para trabajar con sus datos.</p>
        <Card className="mt-4 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-[13px] text-soft max-md:sr-only">
              <tr><th scope="col" className="px-5 py-2.5 font-medium">Pieza</th><th scope="col" className="px-5 py-2.5 font-medium">En esta maqueta</th><th scope="col" className="px-5 py-2.5 font-medium">Para usarlo de verdad</th></tr>
            </thead>
            <tbody className="divide-y">
              {NEEDS.map((r) => (
                <tr key={r.piece} className="max-md:grid max-md:gap-y-1 max-md:px-4 max-md:py-3 md:[&>*]:px-5 md:[&>*]:py-3">
                  <th scope="row" className="font-medium">{r.piece}</th>
                  <td className="text-soft"><span className="text-muted-foreground md:hidden">En la maqueta: </span>{r.here}</td>
                  <td className="text-soft"><span className="text-muted-foreground md:hidden">Hace falta: </span>{r.need}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      <section aria-labelledby="usos" className="mt-14">
        <h2 id="usos" className="text-xl">{uses.length > 1 ? 'Tres usos' : 'Con tu marca'}</h2>
        <p className="mt-1 text-soft">{uses.length > 1 ? 'La misma aplicación con otra marca y otros datos. Entra en cada una para verla.' : 'La misma aplicación, con la marca y los módulos de cada empresa. Se cambian en Ajustes.'}</p>
        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {uses.map((u) => (
            <Card key={u.skin} className="flex flex-col overflow-hidden">
              <MiniHub skin={SKINS[u.skin]} className="h-36 border-b" />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base">{u.title}</h3>
                <p className="mt-1 text-sm text-soft">{u.text}</p>
                <ul className="mt-3 mb-5 list-disc space-y-1 pl-4.5 text-sm marker:text-muted-foreground">{u.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <Button variant={u.skin === skinId ? 'soft' : 'outline'} className="mt-auto self-start" onClick={() => see(u.skin)}>
                  {u.skin === skinId ? 'Ir a Hoy' : `Ver como ${SKINS[u.skin].company}`}<ArrowRight size={15} aria-hidden />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}
