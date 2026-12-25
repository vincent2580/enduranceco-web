/** Norte Consultores: tareas, agenda, decisiones, ayudas, tiempo y actividad. Todo inventado. */
import { activity as act, asks as askRows, blocks, calendar as cal, daily, day, isBefore, past, src, tasks as taskRows, time as timeRows, wd } from '../build'
import type { Decision, HelpRow } from '../types'

export const tasks = taskRows([
  ['NOR-41', 'Oferta para Hoteles Bahía Larga', 'gestion-interna', 'laura', 'doing', 0, 'alta', 90, ['x Qué quieren conseguir', 'x Equipo', 'Precio', 'Enviar a Helena Costa'], src('correo', -1)],
  ['NOR-42', 'Renovar el contrato de Mutua Encina', 'gestion-interna', 'julia', 'doing', 0, 'alta', 45, ['x Texto del contrato anterior', 'Cambiar fechas e importe', 'Enviar a firma'], src('correo', -2)],
  ['NOR-43', 'Ordenar la carpeta de contratos', 'gestion-interna', 'julia', 'todo', 5, 'baja', 60],
  ['NOR-40', 'Enviar 6 facturas', 'gestion-interna', 'julia', 'done', -3, 'alta', 60],
  ['VEG-12', 'Mapa del proceso de admisión', 'procesos-vega', 'andres', 'doing', 0, 'alta', 120, ['x Pasos del turno de mañana', 'Pasos del turno de noche', 'Marcar dónde se espera más']],
  ['VEG-13', 'Preparar el taller con admisión', 'procesos-vega', 'andres', 'todo', 2, 'alta', 60, ['Orden del día', 'Tres preguntas', 'Confirmar la sala']],
  ['VEG-14', 'Preguntas para pacientes', 'procesos-vega', 'iker', 'todo', 1, 'media', 40, ['Cinco preguntas', 'Probarlas con dos personas']],
  ['VEG-11', 'Seis entrevistas', 'procesos-vega', 'andres', 'done', -4, 'alta', 240],
  ['RUT-21', 'Recuperar datos de 22 camiones', 'rutas-norte', 'carla', 'doing', 0, 'alta', 90, ['x Lista de camiones sin datos', 'Llamar a Rita Campos', 'Volver a cargar'], src('correo', -2)],
  ['RUT-22', 'Calcular rutas de la zona sur', 'rutas-norte', 'mateo', 'todo', 4, 'alta', 180, ['Datos completos', 'Comparar con las rutas de hoy']],
  ['RUT-23', 'Decidir si seguimos solo con una zona', 'rutas-norte', 'laura', 'todo', 0, 'alta', 20, ['Leer la nota de Carla', 'Responder']],
  ['PRA-31', 'Panel de ventas en pruebas', 'ventas-prado', 'mateo', 'doing', 0, 'alta', 120, ['x Vista de dirección', 'Vista de tienda', 'Permisos', 'Avisar a Olga Rey']],
  ['PRA-32', 'Informe de las tiendas que no envían datos', 'ventas-prado', 'carla', 'todo', 1, 'media', 45, ['Lista de tiendas', 'Motivo', 'Qué proponemos']],
  ['PRA-33', 'Guía de una página para encargados', 'ventas-prado', 'carla', 'todo', 3, 'media', 40],
  ['PRA-30', 'Limpiar datos de 26 tiendas', 'ventas-prado', 'mateo', 'done', -3, 'alta', 200],
  ['MAR-6', 'Pedir el histórico a Xoel Pazos', 'prevision-marola', 'mateo', 'todo', 0, 'media', 15, ['Decir qué años', 'Poner fecha']],
  ['MAR-7', 'Entrevista con compras', 'prevision-marola', 'andres', 'todo', 1, 'media', 45, ['Cómo deciden hoy', 'Qué semanas falta producto']],
  ['MAR-8', 'Primera previsión', 'prevision-marola', 'mateo', 'todo', 9, 'alta', 180],
  ['ENC-15', 'Llegar a 500 respuestas', 'encuesta-encina', 'iker', 'doing', 0, 'alta', 60, ['x 410 respuestas', 'Llamar a los 90 que faltan']],
  ['ENC-16', 'Informe de resultados', 'encuesta-encina', 'iker', 'todo', 5, 'alta', 120, ['Cinco ideas principales', 'Gráficos']],
  ['ENC-17', 'Comprobar las llamadas del mes', 'encuesta-encina', 'julia', 'todo', 1, 'media', 30, ['Contar llamadas', 'Revisar la factura del centro de llamadas']],
  ['BOS-9', 'Números de los dos planes', 'plan-bosque', 'andres', 'done', -7, 'alta', 180],
  ['BOS-10', 'Llamar a Víctor Lamas antes de la junta', 'plan-bosque', 'laura', 'todo', 2, 'media', 20, ['Dudas de la junta', 'Fecha de la decisión']],
  ['SOL-18', 'Preparar la reunión de cierre', 'turnos-sol', 'iker', isBefore(1, '12:00') ? 'todo' : 'done', 0, 'media', 30, ['x Informe de horas extra', 'Proponer revisión cada seis meses']],
  ['SOL-19', 'Última factura', 'turnos-sol', 'julia', 'todo', 2, 'media', 15],
  ['LIN-5', 'Comparar los dos proveedores finalistas', 'web-lince', 'carla', 'todo', 3, 'baja', 60, ['Precio', 'Plazo', 'Soporte']],
])

export const focus = {
  laura: ['NOR-41', 'RUT-23', 'BOS-10'],
  andres: ['VEG-12', 'VEG-13', 'MAR-7'],
  carla: ['RUT-21', 'PRA-32', 'PRA-33'],
  mateo: ['PRA-31', 'MAR-6', 'RUT-22'],
  julia: ['NOR-42', 'ENC-17', 'SOL-19'],
  iker: ['ENC-15', isBefore(1, '12:00') ? 'SOL-18' : 'ENC-16', 'VEG-14'],
}

export const asks = askRows([
  ['laura', 'carla', 'revisar', 'Nota sobre los 22 camiones sin datos', -1, '16:40', 'rutas-norte', 'ruta'],
  ['laura', 'julia', 'aprobar', 'Gastos del equipo de este mes', -1, '12:20', 'gestion-interna'],
  ['laura', 'andres', 'revisar', 'Orden del día del taller con admisión', 0, '09:40', 'procesos-vega', 'vega', isBefore(3, '10:00')],
  ['andres', 'laura', 'responder', '¿Puede entrar urgencias en esta fase?', -2, '13:10', 'procesos-vega', 'vega'],
  ['andres', 'mateo', 'responder', '¿Qué día hablas con compras de Marola?', -1, '10:20', 'prevision-marola', 'marola'],
  ['carla', 'mateo', 'revisar', 'Lista de camiones sin datos', 0, '09:20', 'rutas-norte', 'ruta'],
  ['mateo', 'carla', 'responder', '¿Los encargados ven las otras tiendas?', -1, '15:15', 'ventas-prado', 'prado'],
  ['julia', 'iker', 'revisar', 'Llamadas del mes para la encuesta', -1, '17:20', 'encuesta-encina', 'encina'],
  ['iker', 'julia', 'aprobar', 'Importe de la última factura de Sol de Abril', 0, '10:15', 'turnos-sol', 'sol'],
  ['iker', 'andres', 'revisar', 'Preguntas para pacientes', -1, '11:30', 'procesos-vega', 'vega'],
])

export const calendar = cal([
  ...daily('Repaso diario', '09:00', 'laura andres carla mateo julia iker', 'Videollamada'),
  [0, '10:00', 60, 'Planificación de la semana', 'interna', 'laura andres carla mateo julia iker', 'Sala 1'],
  [0, '12:30', 45, 'Vega Clara: seguimiento', 'cliente', 'laura andres', 'Videollamada', { projectId: 'procesos-vega', orgId: 'vega', prep: 'Silvia Arce preguntará por urgencias.' }],
  [0, '16:00', 45, 'Bahía Larga: dudas de la oferta', 'cliente', 'laura iker', 'Videollamada', { orgId: 'bahia', prep: 'Deciden en dos semanas.' }],
  [1, '10:30', 45, 'Ruta Norte: datos que faltan', 'cliente', 'carla mateo laura', 'Videollamada', { projectId: 'rutas-norte', orgId: 'ruta', prep: 'Llevar la lista de 22 camiones.' }],
  [1, '12:00', 45, 'Sol de Abril: cierre', 'cliente', 'iker carla', 'En su oficina', { projectId: 'turnos-sol', orgId: 'sol' }],
  [1, '16:00', 30, 'Contratos y renovaciones', 'interna', 'laura julia', 'Sala 2', { projectId: 'gestion-interna' }],
  [2, '10:00', 45, 'Almacenes Prado: panel en pruebas', 'cliente', 'mateo carla', 'Videollamada', { projectId: 'ventas-prado', orgId: 'prado' }],
  [2, '11:30', 60, 'Uno a uno con Andrés', 'interna', 'laura andres', 'Sala 2'],
  [2, '16:00', 45, 'Marola: entrevista con compras', 'cliente', 'andres mateo', 'Llamada', { projectId: 'prevision-marola', orgId: 'marola' }],
  [3, '10:00', 120, 'Taller con admisión de Vega Clara', 'cliente', 'andres iker', 'En el hospital', { projectId: 'procesos-vega', orgId: 'vega', prep: 'Vienen 9 personas de tres turnos.' }],
  [3, '12:30', 45, 'Bosque Azul: antes de la junta', 'cliente', 'laura', 'Llamada', { projectId: 'plan-bosque', orgId: 'bosque', prep: 'Víctor Lamas quiere repasar costes.' }],
  [4, '10:00', 60, 'Cuentas del mes', 'interna', 'laura julia', 'Sala 2', { prep: 'Julia trae facturas y cobros.' }],
  [4, '12:30', 30, 'Lo mejor de la semana', 'interna', 'laura andres carla mateo julia iker', 'Sala 1'],
])

export const decisions: Decision[] = [
  { id: 'dec-1', code: 'D1', question: '¿Seguimos en Ruta Norte solo con la zona sur?', context: 'Faltan datos de 22 camiones. La zona sur está completa.', recommended: 'Empezar con la zona sur y sumar el resto después.', ifNo: 'Se espera a tener los 60 camiones.', askedById: 'carla', since: past(-1, '16:30'), projectId: 'rutas-norte', orgId: 'ruta', taskId: 'RUT-23',
  effects: {
    go: { result: 'El proyecto empieza por la zona sur. Pasa de «En riesgo» a «Atención».', set: [['project', 'rutas-norte', { health: 'ambar', healthNote: 'Empezamos por la zona sur, que tiene todos los datos.', openQuestions: [], 'nextMilestone.title': 'Rutas de la zona sur', 'nextMilestone.date': wd(4), 'startHere.nextSteps': ['Calcular rutas de la zona sur', 'Prueba de dos semanas', 'Sumar el resto de camiones'] }]] },
    no: { result: 'El proyecto espera a los 60 camiones. La fecha se mueve.', set: [['project', 'rutas-norte', { healthNote: 'En espera de los datos de los 60 camiones.', openQuestions: [], 'nextMilestone.date': wd(10) }], ['task', 'RUT-22', { title: 'En espera: calcular rutas de la zona sur', due: null }]] },
  } },
  { id: 'dec-2', code: 'D2', question: '¿Enviamos la oferta a Bahía Larga por 26.500 €?', context: 'Diez semanas de trabajo. Deciden en dos semanas.', recommended: 'Enviarla hoy con ese precio.', ifNo: 'Se prepara una versión más corta.', askedById: 'iker', since: past(-1, '10:45'), orgId: 'bahia', dealId: 'd-bahia',
  effects: {
    go: { result: 'Oferta enviada (simulado). La ficha del cliente espera respuesta y la tarea NOR-41 queda hecha.', done: ['NOR-41'], drafts: ['b1'], help: ['ayuda-1'], set: [['deal', 'd-bahia', { nextStep: 'Enviada. Deciden en dos semanas' }]] },
    no: { result: 'La oferta se rehace en una versión más corta.', drafts: ['b1'], set: [['deal', 'd-bahia', { nextStep: 'Preparar una versión más corta' }], ['task', 'NOR-41', { title: 'Oferta más corta para Hoteles Bahía Larga', due: wd(2) }]] },
  } },
  { id: 'dec-3', code: 'D3', question: '¿Renovamos con Mutua Encina por 18.000 €?', context: 'Mil encuestas más, repartidas en un año.', recommended: 'Aceptar, con pago cada tres meses.', ifNo: 'Se negocia el número de encuestas.', askedById: 'julia', since: past(-1, '12:00'), orgId: 'encina', dealId: 'd-encina-2',
  effects: {
    go: { result: 'La renovación va a firma: 18.000 €, con pago cada tres meses.', set: [['deal', 'd-encina-2', { nextStep: 'A firma: 18.000 €, con pago cada tres meses' }]] },
    no: { result: 'La renovación vuelve a negociarse y el cierre se retrasa.', set: [['deal', 'd-encina-2', { nextStep: 'Proponer otro número de encuestas a Ana Robledo', closeDate: day(39) }], ['task', 'NOR-42', { title: 'Rehacer la renovación de Mutua Encina con otro número de encuestas', due: wd(5) }]] },
  } },
  { id: 'dec-4', code: 'D4', question: '¿Urgencias entra en esta fase de Vega Clara?', context: 'Sumaría cuatro semanas y cambia el precio.', recommended: 'No ahora. Proponerlo como fase 2.', ifNo: 'Se amplía el proyecto actual.', askedById: 'andres', since: past(-2, '13:10'), projectId: 'procesos-vega', orgId: 'vega', dealId: 'd-vega-2',
  effects: {
    go: { result: 'Urgencias queda como fase 2. La oportunidad pasa a «Propuesta».', asks: ['ask-4'], drafts: ['b2'], set: [['project', 'procesos-vega', { openQuestions: [], healthNote: 'Entrevistas hechas. Urgencias queda para la fase 2.' }], ['deal', 'd-vega-2', { stage: 'propuesta', nextStep: 'Preparar la propuesta de la fase 2' }]] },
    no: { result: 'El proyecto se amplía con urgencias: cuatro semanas más y un precio nuevo.', asks: ['ask-4'], drafts: ['b2'], set: [['project', 'procesos-vega', { openQuestions: [], health: 'ambar', healthNote: 'Se amplía con urgencias: cuatro semanas más.' }], ['deal', 'd-vega-2', { stage: 'negociacion', nextStep: 'Acordar el precio nuevo con Silvia Arce' }], ['contract', 'k-vega', { end: day(110) }]] },
  } },
  { id: 'dec-5', code: 'D5', question: '¿Cada encargado de Prado ve solo su tienda?', context: 'Olga Rey no lo tiene claro. Afecta a los permisos.', recommended: 'Solo su tienda, con la media del grupo.', ifNo: 'Todos ven todas las tiendas.', askedById: 'mateo', since: past(-3, '15:15'), projectId: 'ventas-prado', orgId: 'prado',
  effects: {
    go: { result: 'Los permisos quedan definidos: cada encargado, su tienda.', asks: ['ask-7'], set: [['project', 'ventas-prado', { openQuestions: [], healthNote: 'En fecha. Cada encargado verá solo su tienda, con la media del grupo.' }]] },
    no: { result: 'Los permisos quedan definidos: todos ven todas las tiendas.', asks: ['ask-7'], set: [['project', 'ventas-prado', { openQuestions: [], healthNote: 'En fecha. Todos los encargados verán todas las tiendas.' }]] },
  } },
  { id: 'dec-6', code: 'D6', question: '¿Contratamos a una persona más para datos?', context: 'Mateo está en tres proyectos a la vez.', recommended: 'Buscar a media jornada desde el mes que viene.', ifNo: 'Se retrasa la previsión de Marola.', askedById: 'mateo', since: past(-5, '10:30'),
  effects: {
    go: { result: 'Julia publica la oferta de media jornada.', task: { title: 'Publicar la oferta de media jornada para datos', projectId: 'gestion-interna', assigneeId: 'julia', status: 'todo', due: wd(3), priority: 'media', estimateMin: 45, checklist: [] } },
    no: { result: 'La previsión de Marola se retrasa.', set: [['project', 'prevision-marola', { healthNote: 'Se retrasa: falta el histórico y Mateo está en tres proyectos.', 'nextMilestone.date': wd(16) }], ['task', 'MAR-8', { due: wd(16) }]] },
  } },
]

const h = (n: number, title: string, detail: string, category: HelpRow['category'], off: number, teamCan: boolean, x: Partial<HelpRow> = {}): HelpRow =>
  ({ id: `ayuda-${n}`, title, detail, category, since: past(off, '10:00'), teamCan, helperIds: [], ...x })
export const help: HelpRow[] = [
  h(1, 'Revisar la oferta de Bahía Larga', 'Una segunda lectura antes de enviar.', 'revisión', -1, true, { orgId: 'bahia', helperIds: ['iker'] }),
  h(2, 'Responder a Fermín Soler', 'Pregunta por una factura antigua.', 'correos', -3, true, { orgId: 'noria', prepared: 'Borrador de respuesta' }),
  h(3, 'Caso de éxito de Sol de Abril', 'Una página para la web.', 'vídeo/marketing', -4, true, { projectId: 'turnos-sol', orgId: 'sol', prepared: 'Primer texto' }),
  h(4, 'Ver qué facturas siguen sin cobrar', 'Lista con fecha y contacto.', 'finanzas', -2, true, { prepared: 'Lista de 4 facturas' }),
  h(5, 'Firmar el contrato con el centro de llamadas', 'Solo puede firmarlo dirección.', 'finanzas', -1, false, { projectId: 'encuesta-encina' }),
  h(6, 'Probar el acceso al panel de Prado', 'Entrar con tres perfiles distintos.', 'técnico', -1, true, { projectId: 'ventas-prado' }),
  h(7, 'Actualizar la presentación de la empresa', 'Añadir dos proyectos.', 'vídeo/marketing', -9, true),
  h(8, 'Llamar a Silvia Arce', 'La relación la lleva Laura.', 'correos', -2, false, { orgId: 'vega' }),
]

export const time = timeRows('laura', [
  [0, 'reuniones', null, 2, 2.25], [0, 'reuniones', 'procesos-vega', 0.75, 1], [0, 'foco', 'gestion-interna', 3, 2], [0, 'revisión', 'rutas-norte', 1, 1], [0, 'correo y Slack', null, 1.25, 2],
  [1, 'reuniones', null, 0.75, 0.75], [1, 'reuniones', 'rutas-norte', 0.75, 1.25], [1, 'foco', 'plan-bosque', 3, 2.25], [1, 'revisión', 'procesos-vega', 2.25, 2], [1, 'correo y Slack', null, 1.25, 1.75],
  [2, 'reuniones', null, 1.25, 1.5], [2, 'foco', 'gestion-interna', 4, 3], [2, 'revisión', 'ventas-prado', 1.5, 1.5], [2, 'correo y Slack', null, 1.25, 2],
  [3, 'reuniones', null, 0.25, 0.25], [3, 'reuniones', 'plan-bosque', 0.75, 1], [3, 'foco', 'plan-bosque', 4, 3], [3, 'revisión', 'encuesta-encina', 1.75, 1.75], [3, 'correo y Slack', null, 1.25, 1.75],
  [4, 'reuniones', null, 1.75, 2], [4, 'foco', 'gestion-interna', 3, 2.5], [4, 'revisión', 'turnos-sol', 2, 1.5], [4, 'correo y Slack', null, 1.25, 1.75],
])

export const focusSuggestions = blocks('laura', [
  [0, '14:00', 90, 'Antes de hablar con Bahía Larga', 'NOR-41'],
  [1, '11:30', 120, 'Hueco después de Ruta Norte', 'BOS-10'],
  [2, '15:00', 120, 'Tarde sin reuniones', 'NOR-41'],
  [3, '09:30', 150, 'La mañana más libre de la semana', 'BOS-10'],
  [4, '15:00', 90, 'Cierre de la semana sin interrupciones'],
])

export const activity = act([
  [0, '08:00', 'asistente', 'asistente', 'Envió el resumen de la mañana'],
  [0, '08:45', 'carla', 'jira', 'Movió RUT-21 a «En curso»', 'rutas-norte'],
  [0, '09:20', 'asistente', 'asistente', 'Dejó lista el acta del repaso diario'],
  [0, '09:55', 'mateo', 'pr', 'Subió la vista de dirección para revisar', 'ventas-prado'],
  [0, '10:30', 'iker', 'cliente', 'Mutua Encina llega a 410 respuestas', 'encuesta-encina', 'encina'],
  [0, '11:10', 'asistente', 'cliente', 'Helena Costa confirma la reunión', undefined, 'bahia'],
  [-1, '09:45', 'laura', 'cliente', 'Bahía Larga pide la oferta', undefined, 'bahia'],
  [-1, '10:40', 'andres', 'jira', 'Movió VEG-12 a «En curso»', 'procesos-vega'],
  [-1, '12:00', 'julia', 'entrega', 'Preparó la renovación de Mutua Encina', 'gestion-interna', 'encina'],
  [-1, '13:30', 'asistente', 'asistente', 'Resumió seis entrevistas', 'procesos-vega'],
  [-1, '16:10', 'mateo', 'pr', 'Unió «aviso si falta una tienda»', 'ventas-prado'],
  [-1, '17:15', 'laura', 'decision', 'Dos personas revisan cada oferta', 'gestion-interna'],
  [-2, '09:30', 'carla', 'cliente', 'Rita Campos explica por qué faltan datos', 'rutas-norte', 'ruta'],
  [-2, '11:20', 'iker', 'cliente', 'Mutua Encina quiere renovar', 'encuesta-encina', 'encina'],
  [-2, '12:45', 'carla', 'jira', 'Abrió RUT-21: datos de 22 camiones', 'rutas-norte'],
  [-2, '16:30', 'asistente', 'asistente', 'Preparó el informe de horas extra', 'turnos-sol', 'sol'],
  [-3, '10:00', 'julia', 'entrega', 'Envió 6 facturas'],
  [-3, '11:30', 'mateo', 'jira', 'Terminó PRA-30: datos de 26 tiendas', 'ventas-prado'],
  [-3, '15:00', 'mateo', 'cliente', 'Olga Rey confirma las 26 tiendas', 'ventas-prado', 'prado'],
  [-3, '17:00', 'asistente', 'asistente', 'Avisó de que faltan datos de camiones', 'rutas-norte'],
  [-4, '10:15', 'andres', 'jira', 'Terminó VEG-11: seis entrevistas', 'procesos-vega'],
  [-4, '12:30', 'laura', 'cliente', 'Primera reunión con Bahía Larga', undefined, 'bahia'],
  [-4, '16:00', 'andres', 'entrega', 'Entregó las notas de las entrevistas', 'procesos-vega', 'vega'],
  [-5, '09:50', 'iker', 'jira', 'Actualizó la lista de llamadas', 'encuesta-encina'],
  [-5, '12:10', 'mateo', 'pr', 'Unió «carga de cada noche»', 'ventas-prado'],
  [-5, '17:20', 'laura', 'decision', 'La Noria queda para el mes que viene', undefined, 'noria'],
  [-6, '10:30', 'laura', 'entrega', 'Presentó dos planes a Bosque Azul', 'plan-bosque', 'bosque'],
  [-6, '13:00', 'carla', 'jira', 'Creó LIN-5: comparar proveedores', 'web-lince'],
  [-6, '15:40', 'iker', 'cliente', 'Editorial Faro Verde propone una reunión', undefined, 'faro'],
  [-7, '11:00', 'andres', 'jira', 'Terminó BOS-9: números de los dos planes', 'plan-bosque'],
])
