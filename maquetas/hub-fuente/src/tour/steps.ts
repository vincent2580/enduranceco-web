/** Los pasos de "Visita guiada". Uno por pantalla: título y dos líneas. */
import { IA } from '@/nombre-asistente'
import type { Dataset, ModuleKey } from '@/data/types'
import type { Skin } from '@/skins'

export interface TourStep {
  id: string
  route: (ds: Dataset) => string
  title: (skin: Skin) => string
  text: string | ((skin: Skin) => string)
  /** Bloque que se marca en la pantalla (selector). */
  target: string
  /** Si el módulo está apagado, el paso se salta. */
  module?: ModuleKey
}

export const TOUR_STEPS: TourStep[] = [
  { id: 'hoy', route: () => '/hoy', target: '[data-visita=mis-tres]', title: () => 'Hoy', text: 'Cada persona ve sus 3 tareas y lo que otros esperan de ella. Cambia «Ver como» para ver el día de otra persona.' },
  { id: 'dashboard', route: () => '/dashboard', target: '[data-chart]', title: () => 'Dashboard', text: 'El negocio en una pantalla: leads, clientes, dinero y lo que pide atención. Todo lleva a su detalle.' },
  { id: 'direccion', route: () => '/direccion', module: 'direccion', target: '[data-visita=decisiones]', title: (s) => s.directorLabel, text: `Las decisiones que esperan, con una respuesta recomendada. Se contestan con GO o NO y ${IA.el} avisa a quien preguntó.` },
  { id: 'tareas', route: () => '/tareas', target: '[data-visita=acciones]', title: () => 'Tareas', text: 'Una reunión, una llamada o una visita puede llevar subtareas. Con «Crear», arriba, se añaden desde cualquier pantalla, unidas al cliente y a su oportunidad.' },
  { id: 'calendario', route: () => '/calendario', module: 'calendario', target: '[data-calendario]', title: () => 'Calendario', text: 'Reuniones, tareas, hitos y publicaciones juntos. Pulsa un hueco para crear un evento, o arrástralo para cambiarlo de hora.' },
  { id: 'slack', route: () => '/slack', module: 'slack', target: 'section[aria-label^=Canal], nav[aria-label="Canales de Slack"]', title: () => 'Slack dentro del Hub', text: 'Canales, directos, hilos y búsqueda sin cambiar de aplicación. Un mensaje se convierte en tarea con un clic.' },
  { id: 'ofertas', route: () => '/ofertas', target: '[data-oferta]', title: () => 'Ofertas', text: 'Los servicios, que ocupan días de la agenda, y los infoproductos, sin límite. Lo que cambies aquí cambia en leads, formularios, páginas y correos.' },
  { id: 'clientes', route: () => '/proyectos', target: '[data-etapa]', title: () => 'Proyectos', text: 'Quien ya es cliente, con su trabajo. En tablero o en lista, y con filtros por cliente, proyecto, servicio y responsable.' },
  { id: 'proyecto', route: (ds) => `/proyectos/${ds.projects[0].id}`, target: '[role=tablist]', title: () => 'Un cliente por dentro', text: 'Todo lo que ha pasado, en orden. La franja verde marca cuándo contrató y la roja, lo que se perdió. Slack, las facturas y las notas están en las pestañas.' },
  { id: 'leads', route: () => '/leads', module: 'leads', target: '[data-etapa]', title: () => 'Leads', text: 'Quien aún no es cliente, por etapa. Al convertirlo se crea su proyecto y pasa a «Proyectos».' },
  { id: 'trafico', route: () => '/trafico', module: 'trafico', target: '[data-chart]', title: () => 'Tráfico', text: 'Lo orgánico frente a los anuncios: leads, inversión, coste por lead y clientes. Dentro están los anuncios, las redes, los correos y el contenido.' },
  { id: 'facturacion', route: () => '/facturacion', module: 'facturacion', target: '[data-chart]', title: () => 'Facturación', text: 'Lo facturado, lo cobrado, lo pendiente y el margen. Dentro están las facturas, los cobros, los gastos y los impuestos.' },
  { id: 'equipo', route: () => '/equipo', target: '[data-visita=persona]', title: () => 'Equipo', text: 'Quién está y en qué trabaja. En «Horarios» se ve quién está disponible a cada hora, y en «Vacaciones», quién falta y hasta cuándo.' },
  { id: 'asistente', route: () => '/asistente', module: 'asistente', target: 'article[id^=propuesta]', title: () => `${IA.El} propone`, text: `${IA.El} lee correos, reuniones y Slack, y propone cambios con la prueba al lado. Nada cambia hasta que una persona acepta.` },
  { id: 'como', route: () => '/como-funciona', target: '[data-visita=flujo]', title: () => 'Cómo funciona', text: 'El recorrido de un dato, de la fuente a la pantalla. Debajo, qué hace falta para usarlo con datos propios.' },
  { id: 'ajustes', route: () => '/ajustes', target: '[role=radiogroup]', title: () => 'Ajustes', text: 'Cambia de empresa y apaga módulos: el menú se adapta al momento. Así se vería como producto para otras empresas.' },
]
