/** Los 13 pasos de "Visita guiada". Uno por pantalla: título y dos líneas. */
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
  { id: 'direccion', route: () => '/direccion', module: 'direccion', target: '[data-visita=decisiones]', title: (s) => s.directorLabel, text: `Las decisiones que esperan, con una respuesta recomendada. Se contestan con GO o NO y ${IA.el} avisa a quien preguntó.` },
  { id: 'tareas', route: () => '/tareas', target: '[data-visita=acciones]', title: () => 'Tareas y acciones', text: 'Una reunión, una llamada o una visita puede llevar subtareas. Con «Crear», arriba, se añaden desde cualquier pantalla, unidas al cliente y a su oportunidad.' },
  { id: 'calendario', route: () => '/calendario', module: 'calendario', target: '[data-calendario]', title: () => 'Calendario', text: 'Reuniones, tareas, hitos y publicaciones juntos. Pulsa un hueco para crear un evento, o arrástralo para cambiarlo de hora.' },
  { id: 'proyecto', route: (ds) => `/proyectos/${ds.projects[0].id}`, target: 'article', title: () => 'Ficha de proyecto', text: '«Empieza aquí» cuenta para qué es el proyecto, qué se ha decidido y qué sigue. Así cualquiera puede ayudar desde el primer día.' },
  { id: 'equipo', route: () => '/equipo', target: '[data-visita=persona]', title: () => 'Equipo', text: 'En qué está cada uno y sus objetivos de la semana. Nadie cuenta horas: solo se marca quién está fuera.' },
  { id: 'slack', route: () => '/slack', module: 'slack', target: 'section[aria-label^=Canal], nav[aria-label="Canales de Slack"]', title: () => 'Slack dentro del Hub', text: 'Canales, directos, hilos y búsqueda sin cambiar de aplicación. Un mensaje se convierte en tarea con un clic.' },
  { id: 'clientes', route: () => '/clientes', module: 'clientes', target: '[data-etapa]', title: () => 'Clientes', text: 'Las oportunidades por etapa, con sus totales. Avisa de contratos que acaban pronto y de clientes sin contacto.' },
  { id: 'leads', route: () => '/leads', module: 'leads', target: '[data-etapa]', title: () => 'Leads', text: 'Quien se interesa por el curso u otro infoproducto, por etapa. Cada persona tiene su ficha, como la de un cliente.' },
  { id: 'trafico', route: () => '/trafico', module: 'trafico', target: '[role=tablist]', title: () => 'Tráfico', text: 'De una idea a un contacto: temas, guiones, montaje y calendario. Quien descarga el ebook queda apuntado, con su permiso.' },
  { id: 'asistente', route: () => '/asistente', module: 'asistente', target: 'article[id^=propuesta]', title: () => `${IA.El} propone`, text: `${IA.El} lee correos, reuniones y Slack, y propone cambios con la prueba al lado. Nada cambia hasta que una persona acepta.` },
  { id: 'como', route: () => '/como-funciona', target: '[data-visita=flujo]', title: () => 'Cómo funciona', text: 'El recorrido de un dato, de la fuente a la pantalla. Debajo, qué hace falta para usarlo con datos propios.' },
  { id: 'ajustes', route: () => '/ajustes', target: '[role=radiogroup]', title: () => 'Ajustes', text: 'Cambia de empresa y apaga módulos: el menú se adapta al momento. Así se vería como producto para otras empresas.' },
]
