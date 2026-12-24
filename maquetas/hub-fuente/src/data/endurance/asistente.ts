/** Endurance & Co: lo que el asistente propone, hace y ha dejado listo. Todo inventado. */
import { ago, day, past, say, src, wd } from '../build'
import type { Draft, Proposal, AsistenteHistoryItem, AsistenteJob } from '../types'

export const proposals: Proposal[] = [
  { id: 'p1', title: 'Subir el importe de «Seguimiento anual de las 9 oficinas»', why: 'Piden también una visita por trimestre.', target: { type: 'deal', id: 'd-valmira-2' },
    changes: [{ field: 'value', label: 'Importe', from: '16.800 €', to: '19.200 €', value: 19200, input: 'importe' }],
    evidence: [{ quote: 'Si incluye una visita por trimestre, podemos llegar a 19.200.', source: src('correo', -1), at: past(-1, '18:40') }], confidence: 'alta', forId: 'alejandro', createdAt: past(0, '08:20') },
  { id: 'p2', title: 'Pasar «Programa de cierre, 12 comerciales» a Propuesta', why: 'Félix Duarte pide precio.', target: { type: 'deal', id: 'd-mirasol' },
    changes: [{ field: 'stage', label: 'Etapa', from: 'Cualificado', to: 'Propuesta', value: 'propuesta', input: 'etapa' }],
    evidence: [{ quote: '¿Nos pasáis precio para los 12?', source: src('correo', -1), at: past(-1, '17:05') }], confidence: 'media', forId: 'ruben', createdAt: past(0, '08:22') },
  { id: 'p3', title: 'Crear tarea: preguntar a Pilar Alcor por el jefe de obra', why: 'Vincent dijo que lo haría y no está apuntado.', target: { type: 'project', id: 'cierre-alcor' }, changes: [],
    createTask: { title: 'Preguntar a Pilar Alcor por el jefe de obra', projectId: 'cierre-alcor', assigneeId: 'vincent', status: 'todo', due: wd(1), priority: 'media', estimateMin: 10, checklist: [], source: src('slack', '#reformas-alcor') },
    evidence: [{ quote: 'Se lo pregunto a Pilar.', source: src('slack', '#reformas-alcor'), at: past(-1, '18:12') }], confidence: 'alta', forId: 'vincent', createdAt: past(0, '08:25') },
  { id: 'p4', title: 'Añadir a Teo Marín como contacto de Seguros Valmira', why: 'Será el responsable de una de las oficinas que faltan.', target: { type: 'org', id: 'valmira' }, changes: [],
    createContact: { orgId: 'valmira', name: 'Teo Marín', role: 'Responsable de oficina', email: 'teo.marin@segurosvalmira.example', source: src('correo', -1) },
    evidence: [{ quote: 'En la oficina del centro, el responsable será Teo Marín.', source: src('correo', -1), at: past(-1, '18:40') }], confidence: 'alta', forId: 'alejandro', createdAt: past(0, '08:26') },
  { id: 'p5', title: 'Mover la fecha de «Consultoría de ventas»', why: 'Faltan dos oficinas y la visita es a final de semana.', target: { type: 'project', id: 'consultoria-valmira' },
    changes: [{ field: 'nextMilestone.date', label: 'Las 9 oficinas al día', from: say(wd(8)), to: say(wd(13)), value: wd(13), input: 'fecha' }],
    evidence: [{ quote: 'No tienen responsable. Las visito y lo dejamos claro.', source: src('slack', '#seguros-valmira'), at: past(-4, '13:20') }], confidence: 'media', forId: 'alejandro', createdAt: past(0, '08:30') },
  { id: 'p6', title: 'Actualizar la descripción de Clínica Dental Brisa', why: 'Abren dos clínicas más.', target: { type: 'org', id: 'brisa' },
    changes: [{ field: 'about', label: 'Descripción', from: 'Tres clínicas y 7 personas en recepción.', to: 'Tres clínicas, 7 personas en recepción. Abren dos más en primavera.', value: 'Tres clínicas, 7 personas en recepción. Abren dos más en primavera.', input: 'texto' }],
    evidence: [{ quote: 'En primavera abrimos dos clínicas nuevas.', source: src('reunion', -5), at: past(-5, '11:00') }], confidence: 'alta', forId: 'vincent', createdAt: past(-1, '19:00') },
  { id: 'p7', title: 'Adelantar el cierre de «Sesiones de repaso»', why: 'Eva Lozano quiere las fechas antes de fin de contrato.', target: { type: 'deal', id: 'd-norteluz-2' },
    changes: [{ field: 'closeDate', label: 'Fecha de cierre', from: say(day(15)), to: say(day(8)), value: day(8), input: 'fecha' }],
    evidence: [{ quote: 'Me gustaría dejar las fechas cerradas la semana que viene.', source: src('correo', -1), at: past(-1, '09:35') }], confidence: 'media', forId: 'vincent', createdAt: past(-1, '19:02') },
  { id: 'p8', title: 'Marcar como hecha «Resultados por oficina»', why: 'La hoja se actualizó, pero solo con 7 de 9 oficinas.', target: { type: 'task', id: 'VAL-32' },
    changes: [{ field: 'status', label: 'Estado', from: 'Por hacer', to: 'Hecha', value: 'done', input: 'texto' }],
    evidence: [{ quote: 'Hoja de resultados actualizada.', source: src('slack', '#seguros-valmira'), at: past(-3, '16:02') }], confidence: 'baja', forId: 'elisa', createdAt: past(0, '09:50') },
]

export const asistenteJobs: AsistenteJob[] = [
  { id: 'j1', text: 'Agrupar 40 llamadas de Rumbo Claro por motivo', progress: 80, startedAt: past(0, '08:40'), forId: 'ruben', projectId: 'formacion-rumbo' },
  { id: 'j2', text: 'Primera versión de la propuesta de Energía Mirasol', progress: 35, startedAt: past(0, '09:30'), forId: 'ruben' },
  { id: 'j3', text: 'Comparar el descuento medio de Norteluz mes a mes', progress: 55, startedAt: past(0, '10:00'), forId: 'vincent', projectId: 'cierre-norteluz' },
]

const done = (n: number, daysAgo: number, text: string, byId: string, source: AsistenteHistoryItem['source'], result: AsistenteHistoryItem['result'] = 'aceptada'): AsistenteHistoryItem => ({ id: `h${n}`, at: ago(daysAgo), text, byId, source, result })
export const asistenteHistory: AsistenteHistoryItem[] = [
  done(1, 1, 'Nueva oportunidad: sesiones de repaso para Norteluz', 'vincent', src('correo', -1)),
  done(2, 2, 'Cala Nueva: motivo de las cancelaciones', 'alejandro', src('correo', -2)),
  done(3, 4, 'Software Tildea: 5 vendedores por teléfono', 'vincent', src('reunion', -3)),
  done(4, 5, 'Cerrar «Consultoría de ventas» de Viajes Orilla Clara como perdida', 'alejandro', src('crm', -4), 'rechazada'),
  done(5, 7, 'Energía Mirasol: contacto de Félix Duarte', 'ruben', src('reunion', -5)),
]

export const drafts: Draft[] = [
  { id: 'b1', forId: 'vincent', kind: 'propuesta', title: 'Propuesta para Software Tildea', to: 'Óscar Beltrán, Software Tildea', body: 'Formación comercial por teléfono para 5 vendedores.\n\nIncluye: cuatro sesiones de 90 minutos, escucha de 20 llamadas y un mes de seguimiento.\nInicio: el mes que viene.\nImporte: 7.800 €.', projectId: 'propuestas', orgId: 'tildea', readyAt: past(0, '08:10') },
  { id: 'b2', forId: 'vincent', kind: 'informe', title: 'Informe final de Ventanas Norteluz', to: 'Eva Lozano, Ventanas Norteluz', body: 'Seis sesiones, 6 comerciales, asistencia completa.\nEl descuento medio baja del 12 % al 7 %.\nSiguiente paso: dos sesiones de repaso.', projectId: 'cierre-norteluz', orgId: 'norteluz', readyAt: past(-2, '15:30') },
  { id: 'b3', forId: 'alejandro', kind: 'correo', title: 'Correo a Carlos Vega con el plan nuevo', to: 'Carlos Vega, Inmobiliaria Cala Nueva', body: 'Hola, Carlos:\n\nEntendemos que las tardes no os van bien. Os proponemos seis sesiones de 45 minutos por la mañana, en vuestra oficina. Empezamos por contestar a los propietarios en menos de una hora.\n\n¿Os parece bien?\n\nAlejandro', projectId: 'proceso-calanueva', orgId: 'calanueva', readyAt: past(0, '08:20') },
  { id: 'b4', forId: 'marina', kind: 'acta', title: 'Tres objeciones reales para la sesión 4', body: '1. «Es más caro que el otro presupuesto.»\n2. «Lo tengo que hablar en casa.»\n3. «Empezamos después del verano.»\n\nCada una con un ejemplo de los presupuestos del equipo.', projectId: 'cierre-alcor', orgId: 'alcor', readyAt: past(0, '08:35') },
  { id: 'b5', forId: 'ruben', kind: 'informe', title: 'Por qué no vienen a la autoescuela', body: 'De 40 llamadas, 22 solo reciben el precio. En 9 se ofrece una visita. De esas 9, vienen 6.\n\nRecomendación: ofrecer la visita siempre, antes de dar el precio.', projectId: 'formacion-rumbo', orgId: 'rumbo', readyAt: past(0, '09:15') },
  { id: 'b6', forId: 'elisa', kind: 'mensaje', title: 'Mensaje a las dos oficinas que faltan', to: 'Rosa Entrena, Seguros Valmira', body: 'Hola, Rosa: nos faltan los datos de dos oficinas para el resumen del lunes. ¿Nos los puedes enviar hoy? Gracias.', projectId: 'consultoria-valmira', orgId: 'valmira', readyAt: past(0, '09:30') },
  { id: 'b7', forId: 'hugo', kind: 'informe', title: 'Dudas de alumnos para la lección 4', body: 'Lo que más preguntan al acabar un programa:\n1. Cómo hablar del precio sin bajar la voz.\n2. Qué decir cuando piden tiempo para pensarlo.\n3. Cuándo volver a llamar.', projectId: 'curso-video', readyAt: past(-1, '12:00') },
]
