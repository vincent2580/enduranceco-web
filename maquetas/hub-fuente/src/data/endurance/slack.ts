/** Endurance & Co: canales y mensajes de Slack. Todo inventado. */
import { chat } from '../build'
import type { Channel } from '../types'

const all = ['vincent', 'alejandro', 'marina', 'ruben', 'elisa', 'hugo', 'asistente']
export const channels: Channel[] = [
  { id: 'ventas', name: 'ventas', topic: 'Clientes nuevos y propuestas', memberIds: all, projectId: 'propuestas' },
  { id: 'alcor', name: 'reformas-alcor', topic: 'Programa de cierre', memberIds: ['vincent', 'marina', 'elisa', 'asistente'], projectId: 'cierre-alcor' },
  { id: 'brisa', name: 'clinica-brisa', topic: 'Formación de recepción', memberIds: ['vincent', 'ruben', 'elisa', 'asistente'], projectId: 'recepcion-brisa' },
  { id: 'valmira', name: 'seguros-valmira', topic: 'Nueve oficinas, un proceso', memberIds: ['alejandro', 'elisa', 'vincent', 'asistente'], projectId: 'consultoria-valmira' },
  { id: 'calanueva', name: 'cala-nueva', topic: 'Proceso comercial', memberIds: ['alejandro', 'vincent', 'marina', 'asistente'], projectId: 'proceso-calanueva' },
  { id: 'contenidos', name: 'contenidos', topic: 'Curso en vídeo, web y publicaciones', memberIds: all, projectId: 'curso-video' },
  { id: 'socios', name: 'socios', topic: 'Lo que hablan Vincent y Alejandro', memberIds: ['vincent', 'alejandro', 'asistente'], private: true },
]

export const messages = [
  ...chat('ventas', [
    [-5, '12:05', 'ruben', 'Reunión con Energía Mirasol. 12 comerciales en la calle y muchas cancelaciones después de firmar.', { reactions: [['Bien', 2]] }],
    [-5, '12:20', 'alejandro', 'Buen caso para el programa de cierre.'],
    [-3, '13:00', 'vincent', 'Software Tildea: 5 vendedores por teléfono. Quieren empezar el mes que viene.', { taskId: 'PRO-11' }],
    [-3, '13:10', 'marina', 'Lola Almarza escribió desde la web. Vende vino a 300 restaurantes. La llamo esta semana.'],
    [-1, '13:18', 'vincent', 'Óscar Beltrán pide la propuesta esta semana.', { replies: [[-1, '13:25', 'alejandro', 'Cuatro sesiones y un mes de seguimiento, ¿no?'], [-1, '13:27', 'vincent', 'Eso es.']] }],
    [-1, '16:05', 'elisa', 'Este mes salen 4 facturas. @{vincent} falta que mires la de Norteluz.', { reply: 'La miro hoy y te digo antes de las 14:00.' }],
    [0, '09:10', 'asistente', 'Llevamos más de 30 días sin hablar con Amparo Ruiz, de Viajes Orilla Clara.', { taskId: 'PRO-12' }],
    [0, '10:06', 'vincent', '@{alejandro} precio de Tildea: 7.800 €. Si quieres cambiar algo, la propuesta está abierta.', { taskId: 'PRO-11', reply: 'De acuerdo. Pongo el mes de seguimiento en la primera línea.' }],
    [0, '10:50', 'ruben', '@{vincent} ¿puedo pasar un día en la calle con Mirasol antes de la propuesta?', { reply: 'Sí. Un día con dos comerciales y después hacemos la propuesta.' }],
  ]),
  ...chat('alcor', [
    [-10, '12:00', 'marina', 'Sesión 3 hecha. Vienen los 8. Les cuesta hablar del precio.', { reactions: [['Bien', 3]] }],
    [-9, '10:00', 'vincent', 'Entonces la sesión 4 va entera de precio y objeciones.'],
    [-5, '09:52', 'marina', 'La encuesta de la sesión 3 da un 4,6 sobre 5.', { reactions: [['Bien', 4]] }],
    [-3, '11:10', 'vincent', 'Pilar Alcor dice que ya cierran uno de cada cuatro presupuestos.'],
    [-2, '16:00', 'elisa', 'Confirmada la sala de Alcor para la sesión 4.'],
    [-1, '18:05', 'marina', '¿Invitamos al jefe de obra a la sesión 5?', { replies: [[-1, '18:12', 'vincent', 'Se lo pregunto a Pilar.']] }],
    [0, '09:36', 'marina', '@{vincent} he subido el ejercicio de precio. ¿Lo miras?', { taskId: 'ALC-21', reply: 'Lo miro ahora. Si está bien, lo imprime Elisa.' }],
    [0, '11:00', 'asistente', 'Nico Baena ha enviado la hoja de presupuestos del mes. Está en el proyecto.', { projectId: 'cierre-alcor' }],
  ]),
  ...chat('brisa', [
    [-8, '10:20', 'ruben', 'Guion de llamada en una página, listo.', { taskId: 'BRI-12' }],
    [-7, '12:40', 'vincent', 'Me gusta. Lo llevo esta semana a las 3 clínicas.'],
    [-5, '15:10', 'vincent', 'Guion en uso en las 3 clínicas. Sonia Gil está contenta.', { reactions: [['Bien', 2]] }],
    [-4, '09:15', 'asistente', 'Esta semana recepción ha confirmado 31 primeras visitas. La semana pasada fueron 24.'],
    [-3, '10:45', 'vincent', 'Abren dos clínicas más en primavera. Les propongo formar también a esos equipos.'],
    [-1, '12:15', 'elisa', '@{vincent} ¿qué días puedes dar la segunda sesión?', { taskId: 'BRI-15', reply: 'Jueves o viernes por la mañana.' }],
    [-1, '12:50', 'ruben', 'Para la sesión busco tres llamadas: una buena, una normal y una mala.'],
    [0, '10:20', 'ruben', '@{vincent} ya tengo las tres llamadas. Están en el proyecto.', { projectId: 'recepcion-brisa', reply: 'Perfecto, las escucho esta tarde.' }],
  ]),
  ...chat('valmira', [
    [-6, '10:10', 'elisa', 'Datos de la semana: 6 oficinas usan ya los cinco pasos.'],
    [-4, '13:00', 'alejandro', 'Segunda sesión hecha. Siete de nueve oficinas al día.', { reactions: [['Bien', 3]] }],
    [-4, '13:12', 'vincent', '¿Qué pasa con las otras dos?'],
    [-4, '13:20', 'alejandro', 'No tienen responsable. Las visito y lo dejamos claro.', { taskId: 'VAL-31' }],
    [-3, '16:02', 'elisa', 'Hoja de resultados actualizada.', { projectId: 'consultoria-valmira' }],
    [-2, '09:30', 'asistente', 'Rosa Entrena propone esta semana para la primera visita.', { reply: 'Esta semana me va bien, a las 12:00.' }],
    [-1, '16:00', 'alejandro', '@{elisa} ¿tienes ya los datos de las 9 oficinas?', { taskId: 'VAL-32', reply: 'Me faltan dos. Los pido hoy.' }],
    [0, '09:45', 'elisa', 'Tengo 7. Pido hoy las dos que faltan.'],
  ]),
  ...chat('calanueva', [
    [-9, '17:00', 'alejandro', 'Cala Nueva cancela la sesión de mañana.'],
    [-8, '09:20', 'vincent', 'Una vez pasa. Dos, hablamos con ellos.'],
    [-2, '10:05', 'alejandro', 'Han vuelto a cancelar. Carlos Vega dice que las tardes no les van bien.'],
    [-2, '10:20', 'marina', 'Por la mañana puedo ir yo, si son sesiones cortas.'],
    [-1, '17:40', 'alejandro', 'Plan nuevo: seis sesiones de 45 minutos por la mañana. @{vincent} te lo enseño antes de la reunión con Carlos.', { taskId: 'CAL-7', reply: 'Perfecto. Yo empezaría por la respuesta a propietarios.' }],
    [-1, '17:45', 'alejandro', '@{marina} ¿puedes martes y jueves a las 9:30?', { reply: 'Martes sí. Los jueves, a partir de las 10:30.' }],
    [0, '09:15', 'marina', 'Los martes sin problema. Los jueves, desde las 10:30.'],
    [0, '11:16', 'asistente', 'Carlos Vega confirma la reunión.', { projectId: 'proceso-calanueva' }],
  ]),
  ...chat('contenidos', [
    [-6, '12:32', 'hugo', 'He cambiado el formulario de la web. Avisadme si algo va raro.'],
    [-4, '12:22', 'hugo', 'Lección 3 montada: 5 minutos y 40 segundos.', { reactions: [['Bien', 4]] }],
    [-3, '14:05', 'hugo', 'Página de programas nueva, publicada.'],
    [-2, '10:00', 'elisa', 'Algunos mensajes de la web llegan dos veces.', { replies: [[-2, '10:12', 'hugo', 'Lo miro a la vuelta de vacaciones.']] }],
    [-2, '12:05', 'hugo', 'Guion de la lección 4 terminado. @{vincent} es la tuya.', { taskId: 'CUR-15', reply: 'La leo esta semana y te digo cambios.' }],
    [-1, '18:10', 'alejandro', '@{hugo} veo las lecciones 1 y 2 y te dejo notas.', { taskId: 'CUR-16', reply: 'Gracias. El lunes las repaso.' }],
    [0, '09:00', 'asistente', 'Dos clientes han preguntado este mes por el curso en vídeo.'],
    [0, '10:25', 'elisa', '@{alejandro} ¿reservamos la sala grande para la jornada de primavera? Hay que contestar esta semana.', { reply: 'Sí, reserva el primer día.' }],
  ]),
  ...chat('socios', [
    [-8, '19:00', 'alejandro', 'Abro este canal para lo que decidimos entre los dos.'],
    [-6, '09:20', 'vincent', 'Las decisiones, en la Cabina. La primera respuesta vale y el otro la ve.', { reactions: [['De acuerdo', 1]] }],
    [-4, '18:30', 'alejandro', 'Valmira puede ser un contrato de un año. Lo muevo yo.'],
    [-3, '19:05', 'vincent', 'Yo me quedo con Tildea y con el cierre de Norteluz.'],
    [-2, '18:45', 'alejandro', 'Si Cala Nueva cancela otra vez, paramos y facturamos lo hecho.'],
    [-1, '08:55', 'asistente', 'Hay 2 facturas sin cobrar. La lista está en la Cabina.'],
    [-1, '19:10', 'vincent', '@{alejandro} ¿cerramos el mes juntos esta semana?', { reply: 'Sí. Elisa trae la lista de facturas y lo vemos.' }],
    [0, '08:40', 'asistente', 'Seis decisiones esperan respuesta. Podéis contestar cualquiera de los dos.'],
  ]),
]
