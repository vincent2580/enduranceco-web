/** Endurance & Co: tareas, agenda, decisiones, ayudas, tiempo y actividad. Todo inventado. */
import { activity as act, asks as askRows, blocks, calendar as cal, daily, past, src, tasks as taskRows, time as timeRows, wd } from '../build'
import type { Decision, HelpRow } from '../types'

export const tasks = taskRows([
  ['PRO-11', 'Propuesta para Software Tildea', 'propuestas', 'vincent', 'doing', 0, 'alta', 75, ['x Qué necesitan', 'x Programa de 4 sesiones', 'Precio y fechas', 'Enviar a Óscar Beltrán'], src('correo', -1)],
  ['PRO-12', 'Volver a llamar a Viajes Orilla Clara', 'propuestas', 'alejandro', 'todo', 1, 'media', 20, ['Leer las notas de la última llamada', 'Proponer consultoría corta']],
  ['PRO-9', 'Modelo de propuesta de una página', 'propuestas', 'elisa', 'done', -6, 'media', 60],
  ['PRO-13', 'Calendario y salas del próximo mes', 'propuestas', 'elisa', 'doing', 0, 'alta', 60, ['x Pedir fechas a cada cliente', 'Reservar dos salas', 'Enviar el calendario al equipo']],
  ['ALC-21', 'Ejercicios de la sesión 4', 'cierre-alcor', 'marina', 'doing', 0, 'alta', 90, ['x Tres objeciones reales', 'Práctica por parejas', 'Hoja para llevarse'], src('reunion', -10)],
  ['ALC-22', 'Medir presupuestos aceptados del mes', 'cierre-alcor', 'elisa', 'todo', 2, 'media', 30, ['Pedir la hoja a Nico Baena', 'Actualizar el gráfico']],
  ['ALC-19', 'Encuesta de la sesión 3', 'cierre-alcor', 'marina', 'done', -5, 'baja', 20],
  ['BRI-14', 'Revisar 20 llamadas con el guion nuevo', 'recepcion-brisa', 'ruben', 'todo', 3, 'alta', 120, ['Elegir 20 llamadas', 'Marcar qué paso falta', 'Resumen para Sonia Gil']],
  ['BRI-15', 'Preparar la segunda sesión de recepción', 'recepcion-brisa', 'vincent', 'todo', 1, 'media', 60, ['Elegir tres llamadas', 'Ejercicio de cierre de cita']],
  ['BRI-12', 'Guion de llamada en una página', 'recepcion-brisa', 'ruben', 'done', -7, 'alta', 90],
  ['VAL-31', 'Visitar las dos oficinas que faltan', 'consultoria-valmira', 'alejandro', 'todo', 3, 'alta', 180, ['Acordar día con Rosa Entrena', 'Ver una venta completa', 'Dejar un responsable por oficina'], src('reunion', -4)],
  ['VAL-32', 'Resultados por oficina', 'consultoria-valmira', 'elisa', 'todo', 1, 'media', 45, ['Pedir datos a 9 oficinas', 'Actualizar la hoja']],
  ['VAL-30', 'Segunda sesión con las oficinas', 'consultoria-valmira', 'alejandro', 'done', -4, 'alta', 120],
  ['CAL-7', 'Plan nuevo para Cala Nueva', 'proceso-calanueva', 'alejandro', 'doing', 0, 'alta', 45, ['x Motivo de las cancelaciones', 'Sesiones de 45 minutos por la mañana', 'Enviar a Carlos Vega'], src('correo', -2)],
  ['CAL-8', 'Material para sesiones de 45 minutos', 'proceso-calanueva', 'marina', 'todo', 4, 'media', 90, ['Elegir los 3 temas', 'Una hoja por tema']],
  ['RUM-16', 'Informe de llamadas', 'formacion-rumbo', 'ruben', 'doing', 0, 'alta', 120, ['x Escuchar 40 llamadas', 'x Agrupar por motivo', 'Cinco ejemplos', 'Recomendaciones']],
  ['RUM-17', 'Sesión 1 con las 5 autoescuelas', 'formacion-rumbo', 'marina', 'todo', 6, 'media', 90, ['Leer el informe', 'Preparar el ejercicio']],
  ['TOR-9', 'Guion final para tienda', 'guion-tordesol', 'marina', 'todo', 0, 'alta', 60, ['x Notas de las visitas', 'Dejarlo en una tarjeta', 'Enviar a Martín Oses']],
  ['TOR-8', 'Visitar dos tiendas', 'guion-tordesol', 'ruben', 'done', -3, 'media', 180],
  ['NOR-28', 'Repasar el informe final', 'cierre-norteluz', 'vincent', 'todo', 0, 'alta', 30, ['Comprobar el descuento medio', 'Añadir los siguientes pasos', 'Enviar a Eva Lozano']],
  ['NOR-29', 'Certificados de los 6 comerciales', 'cierre-norteluz', 'elisa', 'todo', 0, 'media', 25, ['Nombres completos', 'Firma', 'Enviar']],
  ['NOR-30', 'Última factura', 'cierre-norteluz', 'elisa', 'todo', 4, 'media', 15],
  ['PUL-4', 'Llamar a Diana Roca', 'escuela-pulso', 'ruben', 'todo', 1, 'baja', 15, ['Preguntar por el nuevo director']],
  ['MVL-3', 'Fichas de cliente con su historial', 'crm-marvela', 'ruben', 'doing', 2, 'alta', 120, ['x Campos acordados', 'Pasar los clientes de una tienda', 'Probarlo con la encargada']],
  ['MVL-4', 'Enseñar el CRM a las 5 tiendas', 'crm-marvela', 'vincent', 'todo', 7, 'media', 90, ['Elegir fecha con Clara Marvela', 'Guía de una página']],
  ['LAG-1', 'Fijar el día de la charla con Bruno Lago', 'charla-lago', 'alejandro', 'todo', 3, 'media', 15, ['Proponer dos fechas', 'Pedir la sala']],
  ['LUN-1', 'Preguntar a Diego Luna qué tal le va', 'curso-luna', 'elisa', 'todo', 10, 'baja', 10],
  ['CUR-13', 'Portada del curso', 'curso-video', 'hugo', 'todo', 4, 'media', 60, ['Dos opciones', 'Elegir con Alejandro']],
  ['CUR-14', 'Guion de la lección 4', 'curso-video', 'hugo', 'done', -2, 'alta', 90],
  ['CUR-15', 'Grabar la lección 4', 'curso-video', 'hugo', 'todo', 7, 'alta', 120, ['Reservar la sala', 'Repasar el guion con Vincent']],
  ['CUR-16', 'Ver las lecciones 1 y 2 antes de enseñarlas', 'curso-video', 'alejandro', 'todo', 2, 'media', 20, ['Apuntar cambios']],
])

export const focus = {
  vincent: ['PRO-11', 'NOR-28', 'BRI-15'],
  alejandro: ['CAL-7', 'PRO-12', 'CUR-16'],
  marina: ['ALC-21', 'TOR-9', 'CAL-8'],
  ruben: ['RUM-16', 'PUL-4', 'BRI-14'],
  elisa: ['PRO-13', 'NOR-29', 'VAL-32'],
  hugo: ['CUR-13', 'CUR-15'],
}

export const asks = askRows([
  ['vincent', 'marina', 'revisar', 'Temas para las sesiones cortas de Cala Nueva', -1, '17:50', 'proceso-calanueva', 'calanueva'],
  ['vincent', 'elisa', 'responder', '¿Qué días puedes dar la segunda sesión en Clínica Brisa?', -1, '12:15', 'recepcion-brisa', 'brisa'],
  ['vincent', 'marina', 'revisar', 'Ejercicio de precio para la sesión 4', 0, '09:35', 'cierre-alcor', 'alcor'],
  ['alejandro', 'vincent', 'revisar', 'Precio de la propuesta de Software Tildea', 0, '10:05', 'propuestas', 'tildea'],
  ['alejandro', 'elisa', 'responder', '¿Reservamos la sala grande para la charla de primavera?', -2, '13:00'],
  ['marina', 'ruben', 'revisar', 'Informe de llamadas de Rumbo Claro', 0, '10:40', 'formacion-rumbo', 'rumbo'],
  ['marina', 'alejandro', 'responder', '¿Puedes dar sesiones cortas por la mañana en Cala Nueva?', -1, '17:45', 'proceso-calanueva', 'calanueva'],
  ['ruben', 'elisa', 'responder', '¿Cuándo llamas a Gimnasios Pulso Alto?', -1, '11:20', 'escuela-pulso', 'pulsoalto'],
  ['elisa', 'vincent', 'aprobar', 'Importe de la última factura de Norteluz', 0, '09:50', 'cierre-norteluz', 'norteluz'],
  ['elisa', 'alejandro', 'responder', '¿Tienes los datos de las 9 oficinas de Valmira?', -1, '16:00', 'consultoria-valmira', 'valmira'],
  ['hugo', 'alejandro', 'revisar', 'Notas sobre las lecciones 1 y 2', -1, '18:10', 'curso-video'],
])

export const calendar = cal([
  ...daily('Repaso diario', '09:00', 'vincent alejandro marina ruben elisa', 'Oficina'),
  [0, '09:30', 30, 'Valmira: resultados del lunes', 'cliente', 'alejandro elisa', 'Videollamada', { projectId: 'consultoria-valmira', orgId: 'valmira', prep: 'Faltan dos oficinas.' }],
  [0, '11:00', 60, 'Planificación de la semana', 'interna', 'vincent alejandro marina ruben elisa', 'Oficina', { prep: 'Cada uno trae sus 3 objetivos.' }],
  [0, '16:00', 45, 'Software Tildea: dudas', 'cliente', 'vincent', 'Videollamada', { orgId: 'tildea', prep: 'Óscar Beltrán pregunta por las fechas.' }],
  [1, '10:00', 45, 'Cala Nueva: plan nuevo', 'cliente', 'alejandro vincent', 'En su oficina', { projectId: 'proceso-calanueva', orgId: 'calanueva', prep: 'Proponer sesiones de 45 minutos por la mañana.' }],
  [1, '12:00', 45, 'Rumbo Claro: informe de llamadas', 'cliente', 'ruben marina', 'Videollamada', { projectId: 'formacion-rumbo', orgId: 'rumbo' }],
  [1, '17:00', 30, 'Precio de las propuestas', 'interna', 'vincent alejandro', 'Oficina', { projectId: 'propuestas' }],
  [2, '10:00', 90, 'Reformas Alcor: sesión de cierre', 'cliente', 'marina vincent', 'En su oficina', { projectId: 'cierre-alcor', orgId: 'alcor', prep: 'Vienen 8 comerciales. Llevar las hojas.' }],
  [2, '12:30', 30, 'Mirasol: día con los comerciales', 'cliente', 'ruben', 'Llamada', { orgId: 'mirasol' }],
  [2, '16:00', 45, 'Lecciones del curso', 'interna', 'alejandro elisa', 'Oficina', { projectId: 'curso-video' }],
  [3, '10:30', 60, 'Clínica Brisa: segunda sesión', 'cliente', 'vincent ruben', 'En la clínica', { projectId: 'recepcion-brisa', orgId: 'brisa', prep: 'Sonia Gil trae tres llamadas.' }],
  [3, '12:00', 60, 'Valmira: visita a una oficina', 'cliente', 'alejandro', 'En su oficina', { projectId: 'consultoria-valmira', orgId: 'valmira' }],
  [3, '16:30', 30, 'Tordesol: guion final', 'cliente', 'marina', 'Videollamada', { projectId: 'guion-tordesol', orgId: 'tordesol' }],
  [4, '10:00', 60, 'Ventas y facturas del mes', 'interna', 'vincent alejandro elisa', 'Oficina', { prep: 'Elisa trae la lista de facturas.' }],
  [4, '12:30', 30, 'Qué hemos aprendido esta semana', 'interna', 'vincent alejandro marina ruben elisa', 'Oficina'],
])

export const decisions: Decision[] = [
  { id: 'dec-1', code: 'D1', question: '¿Seguimos con Cala Nueva en sesiones de 45 minutos?', context: 'Han cancelado dos sesiones. Por la mañana sí pueden.', recommended: 'Seis sesiones cortas por la mañana, en su oficina.', ifNo: 'Se para el proyecto y se factura lo hecho.', askedById: 'marina', since: past(-1, '17:40'), projectId: 'proceso-calanueva', orgId: 'calanueva',
  effects: {
    go: { result: 'El proyecto sigue, con sesiones cortas. Pasa de «En riesgo» a «Atención».', set: [['project', 'proceso-calanueva', { health: 'ambar', healthNote: 'Seguimos con seis sesiones de 45 minutos por la mañana.', openQuestions: [], 'nextMilestone.title': 'Primera sesión corta', 'nextMilestone.date': wd(4), 'startHere.nextSteps': ['Fijar las seis fechas con Carlos Vega', 'Primera sesión corta, en su oficina', 'Medir en cuánto tiempo contestan'] }]] },
    no: { result: 'El proyecto pasa a «Cerrando» y se factura lo hecho.', done: ['CAL-7'], drafts: ['b3'], set: [['project', 'proceso-calanueva', { status: 'cerrando', healthNote: 'Se para. Queda facturar lo hecho.', openQuestions: [], 'nextMilestone.title': 'Factura de lo hecho', 'nextMilestone.date': wd(4), 'startHere.nextSteps': ['Llamar a Carlos Vega', 'Facturar lo hecho'] }], ['task', 'CAL-8', { title: 'En espera: material para sesiones de 45 minutos', due: null }]], task: { title: 'Facturar lo hecho en Cala Nueva', projectId: 'proceso-calanueva', assigneeId: 'alejandro', status: 'todo', due: wd(4), priority: 'media', estimateMin: 20, checklist: [] } },
  } },
  { id: 'dec-2', code: 'D2', question: '¿Enviamos la propuesta a Software Tildea por 7.800 €?', context: 'Cuatro sesiones y un mes de seguimiento para 5 vendedores.', recommended: 'Enviarla hoy, con inicio el mes que viene.', ifNo: 'Se baja a tres sesiones.', askedById: 'elisa', since: past(-1, '10:00'), orgId: 'tildea', dealId: 'd-tildea',
  effects: {
    go: { result: 'Propuesta enviada (simulado). La ficha del cliente espera respuesta y la tarea PRO-11 queda hecha.', done: ['PRO-11'], asks: ['ask-4'], drafts: ['b1'], set: [['deal', 'd-tildea', { nextStep: 'Enviada. Esperar la respuesta de Óscar Beltrán' }]] },
    no: { result: 'El importe de la oportunidad baja a 5.900 € y la propuesta se rehace con tres sesiones.', asks: ['ask-4'], drafts: ['b1'], set: [['deal', 'd-tildea', { value: 5900, nextStep: 'Rehacer la propuesta con tres sesiones' }], ['task', 'PRO-11', { title: 'Propuesta para Software Tildea, con tres sesiones', due: wd(1) }]] },
  } },
  { id: 'dec-3', code: 'D3', question: '¿El curso se vende solo o únicamente con un taller?', context: 'Hay 3 lecciones montadas. Dos clientes han preguntado.', recommended: 'Venderlo solo y ofrecerlo también con cada taller.', ifNo: 'Solo se ofrece con un taller.', askedById: 'hugo', since: past(-4, '16:00'), projectId: 'curso-video',
  effects: {
    go: { result: 'El curso se vende solo y también con cada taller.', set: [['project', 'curso-video', { healthNote: '3 de 8 lecciones montadas. Se vende solo.', openQuestions: [], 'startHere.nextSteps': ['Grabar la lección 4', 'Preparar la página de venta', 'Enseñar 2 lecciones a Reformas Alcor'] }]], task: { title: 'Página para vender el curso', projectId: 'curso-video', assigneeId: 'elisa', status: 'todo', due: wd(6), priority: 'media', estimateMin: 90, checklist: [] } },
    no: { result: 'El curso solo se ofrece con un taller.', set: [['project', 'curso-video', { healthNote: '3 de 8 lecciones montadas. Solo va con un taller.', openQuestions: [], 'startHere.nextSteps': ['Grabar la lección 4', 'Enseñar 2 lecciones a Reformas Alcor', 'Añadir el curso a cada taller'] }]] },
  } },
  { id: 'dec-4', code: 'D4', question: '¿Ofrecemos un taller de seguimiento a Norteluz?', context: 'Su contrato acaba en menos de tres semanas y lo han pedido.', recommended: 'Ofrecerlas por 2.900 € junto al informe final.', ifNo: 'Se cierra sin repaso.', askedById: 'elisa', since: past(-1, '12:20'), projectId: 'cierre-norteluz', orgId: 'norteluz', dealId: 'd-norteluz-2',
  effects: {
    go: { result: 'Precio enviado con el informe final (simulado). La oportunidad pasa a «Negociación».', help: ['ayuda-2'], set: [['deal', 'd-norteluz-2', { stage: 'negociacion', nextStep: 'Precio enviado. Acordar las dos fechas con Eva Lozano' }]] },
    no: { result: 'La oportunidad pasa a «Perdido» y el proyecto se cierra sin repaso.', set: [['deal', 'd-norteluz-2', { stage: 'perdido', nextStep: 'Ninguno', lostReason: 'Decidimos no ofrecerlo' }], ['project', 'cierre-norteluz', { 'startHere.nextSteps': ['Enviar informe final', 'Entregar certificados'] }]] },
  } },
  { id: 'dec-5', code: 'D5', question: '¿Reservamos la sala para la charla de primavera?', context: 'La sala de 60 plazas está libre dos días. Hay que contestar esta semana.', recommended: 'Reservar el primero de los dos días.', ifNo: 'Se busca una sala más pequeña.', askedById: 'elisa', since: past(-2, '13:00'),
  effects: {
    go: { result: 'Elisa reserva el primero de los dos días.', asks: ['ask-5'], task: { title: 'Reservar la sala de la charla de primavera, primer día', projectId: 'propuestas', assigneeId: 'elisa', status: 'todo', due: wd(1), priority: 'alta', estimateMin: 15, checklist: [] } },
    no: { result: 'Elisa busca una sala más pequeña.', asks: ['ask-5'], help: ['ayuda-5'], task: { title: 'Buscar una sala más pequeña para la charla de primavera', projectId: 'propuestas', assigneeId: 'elisa', status: 'todo', due: wd(3), priority: 'media', estimateMin: 45, checklist: [] } },
  } },
  { id: 'dec-6', code: 'D6', question: '¿Rubén pasa un día en la calle con Energía Mirasol?', context: 'Es un día sin facturar, antes de la propuesta.', recommended: 'Sí, un día con dos comerciales.', ifNo: 'Se prepara la propuesta solo con la reunión.', askedById: 'ruben', since: past(-3, '11:10'), orgId: 'mirasol', dealId: 'd-mirasol',
  effects: {
    go: { result: 'Siguiente paso de la oportunidad: un día en la calle con dos comerciales.', set: [['deal', 'd-mirasol', { nextStep: 'Rubén pasa un día en la calle. Después, la propuesta' }]] },
    no: { result: 'Siguiente paso de la oportunidad: preparar la propuesta con lo hablado en la reunión.', set: [['deal', 'd-mirasol', { nextStep: 'Preparar la propuesta con lo hablado en la reunión' }]] },
  } },
]

const h = (n: number, title: string, detail: string, category: HelpRow['category'], off: number, teamCan: boolean, x: Partial<HelpRow> = {}): HelpRow =>
  ({ id: `ayuda-${n}`, title, detail, category, since: past(off, '10:00'), teamCan, helperIds: [], ...x })
export const help: HelpRow[] = [
  h(1, 'Elegir tres llamadas para la sesión de Brisa', 'Una buena, una normal y una mala.', 'revisión', -1, true, { projectId: 'recepcion-brisa', orgId: 'brisa', helperIds: ['ruben'] }),
  h(2, 'Contestar a Eva Lozano sobre el repaso', 'Pide precio para dos sesiones.', 'correos', -1, true, { projectId: 'cierre-norteluz', orgId: 'norteluz', prepared: 'Borrador de respuesta' }),
  h(3, 'Vídeo corto de resultados de Norteluz', 'Un minuto, con permiso del cliente.', 'vídeo/marketing', -5, true, { projectId: 'cierre-norteluz', orgId: 'norteluz' }),
  h(4, 'Ver qué facturas siguen sin cobrar', 'Lista con fecha y contacto.', 'finanzas', -3, true, { prepared: 'Lista de 2 facturas' }),
  h(5, 'Firmar el contrato de la sala', 'Solo puede firmarlo un socio.', 'finanzas', -2, false),
  h(6, 'Revisar los textos de la web', 'Tres páginas de talleres.', 'revisión', -6, true, { prepared: 'Lista de 9 cambios' }),
  h(7, 'Publicar dos ideas de la sesión de Alcor', 'Sin nombrar al cliente.', 'vídeo/marketing', -4, true, { projectId: 'cierre-alcor' }),
  h(8, 'Arreglar el formulario de la web', 'Algunos mensajes llegan dos veces.', 'técnico', -2, true),
  h(9, 'Responder a Lola Almarza', 'Escribió desde la web hace días.', 'correos', -7, true, { orgId: 'almarza', prepared: 'Borrador de respuesta' }),
  h(10, 'Llamar a Pilar Alcor por el segundo grupo', 'La relación la lleva Vincent.', 'correos', -3, false, { orgId: 'alcor' }),
]

export const time = [...timeRows('vincent', [
  [0, 'reuniones', null, 1.25, 1.5], [0, 'reuniones', 'propuestas', 0.75, 1], [0, 'foco', 'propuestas', 3, 2], [0, 'revisión', 'cierre-norteluz', 1.5, 1.5], [0, 'correo y Slack', null, 1.5, 2.25],
  [1, 'reuniones', null, 0.75, 1], [1, 'reuniones', 'proceso-calanueva', 0.75, 1.25], [1, 'foco', 'recepcion-brisa', 3, 2.25], [1, 'revisión', 'cierre-alcor', 2, 1.5], [1, 'correo y Slack', null, 1.5, 2],
  [2, 'reuniones', null, 0.25, 0.25], [2, 'reuniones', 'cierre-alcor', 1.5, 2], [2, 'foco', 'curso-video', 3, 2], [2, 'revisión', 'recepcion-brisa', 1.75, 1.75], [2, 'correo y Slack', null, 1.5, 2],
  [3, 'reuniones', null, 0.25, 0.25], [3, 'reuniones', 'recepcion-brisa', 1, 1.25], [3, 'foco', 'propuestas', 3.5, 2.5], [3, 'revisión', 'curso-video', 1.75, 1.75], [3, 'correo y Slack', null, 1.5, 2],
  [4, 'reuniones', null, 1.75, 2], [4, 'foco', 'propuestas', 3, 2.5], [4, 'revisión', 'cierre-norteluz', 1.75, 1.25], [4, 'correo y Slack', null, 1.5, 1.75],
]), ...timeRows('alejandro', [
  [0, 'reuniones', null, 1.25, 1.5], [0, 'reuniones', 'consultoria-valmira', 0.5, 0.75], [0, 'foco', 'proceso-calanueva', 2.5, 2], [0, 'revisión', 'propuestas', 1.5, 1.25], [0, 'correo y Slack', null, 1.75, 2.25],
  [1, 'reuniones', null, 0.75, 0.75], [1, 'reuniones', 'proceso-calanueva', 0.75, 1.25], [1, 'foco', 'proceso-calanueva', 3, 2], [1, 'revisión', 'consultoria-valmira', 1.5, 1.5], [1, 'correo y Slack', null, 1.75, 2.25],
  [2, 'reuniones', null, 0.25, 0.25], [2, 'reuniones', 'curso-video', 0.75, 0.75], [2, 'foco', 'consultoria-valmira', 3.5, 2.75], [2, 'revisión', 'curso-video', 1.5, 1.75], [2, 'correo y Slack', null, 1.75, 2],
  [3, 'reuniones', null, 0.25, 0.25], [3, 'reuniones', 'consultoria-valmira', 1, 1.5], [3, 'foco', 'propuestas', 3, 2], [3, 'revisión', 'proceso-calanueva', 1.75, 1.5], [3, 'correo y Slack', null, 1.75, 2.25],
  [4, 'reuniones', null, 1.75, 2], [4, 'foco', 'consultoria-valmira', 2.5, 2], [4, 'revisión', 'propuestas', 1.75, 1.5], [4, 'correo y Slack', null, 1.75, 2],
])]

export const focusSuggestions = [...blocks('vincent', [
  [0, '13:00', 120, 'Antes de hablar con Software Tildea', 'PRO-11'],
  [1, '11:00', 120, 'Al volver de Cala Nueva', 'BRI-15'],
  [2, '15:30', 120, 'Tarde libre después de la sesión de Alcor'],
  [3, '15:00', 120, 'Tarde sin reuniones', 'PRO-11'],
  [4, '15:00', 90, 'Cierre de la semana sin interrupciones', 'NOR-28'],
]), ...blocks('alejandro', [
  [0, '12:30', 90, 'Después de planificar la semana', 'CAL-7'],
  [1, '11:30', 120, 'Al volver de Cala Nueva', 'CAL-7'],
  [2, '09:45', 150, 'La mañana más libre de la semana', 'CUR-16'],
  [3, '15:00', 120, 'Tarde sin reuniones', 'VAL-31'],
  [4, '15:00', 90, 'Cierre de la semana sin interrupciones', 'PRO-12'],
])]

export const activity = act([
  [0, '08:00', 'asistente', 'asistente', 'Envió el resumen de la mañana'],
  [0, '08:50', 'ruben', 'jira', 'Movió RUM-16 a «En curso»', 'formacion-rumbo'],
  [0, '09:20', 'asistente', 'asistente', 'Dejó lista el acta del repaso diario'],
  [0, '09:50', 'marina', 'entrega', 'Subió el ejercicio de precio para revisar', 'cierre-alcor', 'alcor'],
  [0, '10:30', 'vincent', 'jira', 'Movió PRO-11 a «En curso»', 'propuestas'],
  [0, '11:15', 'asistente', 'cliente', 'Carlos Vega confirma la reunión', 'proceso-calanueva', 'calanueva'],
  [-1, '09:40', 'vincent', 'cliente', 'Eva Lozano pide un taller de seguimiento', 'cierre-norteluz', 'norteluz'],
  [-1, '11:00', 'asistente', 'asistente', 'Resumió 12 llamadas de Rumbo Claro', 'formacion-rumbo'],
  [-1, '12:10', 'elisa', 'entrega', 'Envió 4 facturas'],
  [-1, '13:15', 'vincent', 'cliente', 'Software Tildea pide la propuesta esta semana', undefined, 'tildea'],
  [-1, '16:20', 'ruben', 'jira', 'Terminó «escuchar 40 llamadas»', 'formacion-rumbo'],
  [-1, '17:30', 'alejandro', 'jira', 'Creó CAL-7: plan nuevo', 'proceso-calanueva'],
  [-1, '18:00', 'vincent', 'decision', 'Acepta una tarjeta en lugar de un manual', 'guion-tordesol'],
  [-2, '10:00', 'alejandro', 'cliente', 'Cala Nueva cancela la sesión', 'proceso-calanueva', 'calanueva'],
  [-2, '12:00', 'hugo', 'jira', 'Terminó CUR-14: guion de la lección 4', 'curso-video'],
  [-2, '15:30', 'asistente', 'asistente', 'Preparó el informe final de Norteluz', 'cierre-norteluz', 'norteluz'],
  [-2, '17:00', 'marina', 'entrega', 'Envió el borrador del guion a Martín Oses', 'guion-tordesol', 'tordesol'],
  [-3, '09:30', 'ruben', 'jira', 'Terminó TOR-8: visitar dos tiendas', 'guion-tordesol'],
  [-3, '11:45', 'vincent', 'cliente', 'Primera reunión con Software Tildea', undefined, 'tildea'],
  [-3, '14:00', 'hugo', 'pr', 'Publicó la nueva página de talleres en la web'],
  [-3, '16:00', 'elisa', 'jira', 'Actualizó los resultados por oficina', 'consultoria-valmira'],
  [-4, '10:30', 'alejandro', 'entrega', 'Dio la segunda sesión en Seguros Valmira', 'consultoria-valmira', 'valmira'],
  [-4, '12:20', 'hugo', 'entrega', 'Montó la lección 3', 'curso-video'],
  [-4, '16:15', 'alejandro', 'decision', 'Visitará las dos oficinas de Valmira que faltan', 'consultoria-valmira'],
  [-5, '09:50', 'marina', 'jira', 'Terminó ALC-19: encuesta de la sesión 3', 'cierre-alcor'],
  [-5, '11:30', 'ruben', 'cliente', 'Primera reunión con Energía Mirasol', undefined, 'mirasol'],
  [-5, '15:00', 'vincent', 'entrega', 'Llevó el guion a las 3 clínicas', 'recepcion-brisa', 'brisa'],
  [-6, '10:00', 'elisa', 'jira', 'Terminó PRO-9: modelo de propuesta', 'propuestas'],
  [-6, '12:30', 'hugo', 'pr', 'Cambió el formulario de contacto de la web'],
  [-6, '17:10', 'asistente', 'asistente', 'Actualizó 4 fichas de clientes con permiso'],
])
