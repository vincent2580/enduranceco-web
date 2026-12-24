/** Norte Consultores: lo que el asistente propone, hace y ha dejado listo. Todo inventado. */
import { ago, day, past, say, src, wd } from '../build'
import type { Draft, Proposal, AsistenteHistoryItem, AsistenteJob } from '../types'

export const proposals: Proposal[] = [
  { id: 'p1', title: 'Subir el importe de «Mejorar las reservas directas»', why: 'Han sumado un hotel más.', target: { type: 'deal', id: 'd-bahia' },
    changes: [{ field: 'value', label: 'Importe', from: '26.500 €', to: '29.800 €', value: 29800, input: 'importe' }],
    evidence: [{ quote: 'Al final entra también el hotel del puerto.', source: src('correo', -1), at: past(-1, '18:10') }], confidence: 'alta', forId: 'laura', createdAt: past(0, '08:20') },
  { id: 'p2', title: 'Pasar «Organización de turnos» a Propuesta', why: 'Pilar Roca pide precio después de la visita.', target: { type: 'deal', id: 'd-cantera' },
    changes: [{ field: 'stage', label: 'Etapa', from: 'Cualificado', to: 'Propuesta', value: 'propuesta', input: 'etapa' }],
    evidence: [{ quote: 'Cuando vengáis, traed también un precio.', source: src('correo', -1), at: past(-1, '16:45') }], confidence: 'media', forId: 'andres', createdAt: past(0, '08:22') },
  { id: 'p3', title: 'Crear tarea: leer a mano los datos de 13 camiones', why: 'Carla dijo que se puede y nadie lo tiene apuntado.', target: { type: 'project', id: 'rutas-norte' }, changes: [],
    createTask: { title: 'Leer a mano los datos de 13 camiones', projectId: 'rutas-norte', assigneeId: 'carla', status: 'todo', due: wd(2), priority: 'alta', estimateMin: 60, checklist: [], source: src('slack', '#ruta-norte') },
    evidence: [{ quote: 'Sí, pero tardan dos días.', source: src('slack', '#ruta-norte'), at: past(-2, '09:58') }], confidence: 'media', forId: 'carla', createdAt: past(0, '08:25') },
  { id: 'p4', title: 'Añadir a Lidia Torres como contacto de Mutua Encina', why: 'Firma la renovación.', target: { type: 'org', id: 'encina' }, changes: [],
    createContact: { orgId: 'encina', name: 'Lidia Torres', role: 'Contratos', email: 'lidia.torres@mutuaencina.example', source: src('correo', -2) },
    evidence: [{ quote: 'El contrato lo firma Lidia Torres.', source: src('correo', -2), at: past(-2, '11:15') }], confidence: 'alta', forId: 'iker', createdAt: past(0, '08:26') },
  { id: 'p5', title: 'Mover la fecha de «Previsión de compras»', why: 'El histórico de dos años no ha llegado.', target: { type: 'project', id: 'prevision-marola' },
    changes: [{ field: 'nextMilestone.date', label: 'Primera previsión', from: say(wd(9)), to: say(wd(14)), value: wd(14), input: 'fecha' }],
    evidence: [{ quote: 'Estoy buscando los datos de esos dos años.', source: src('correo', -17), at: past(-17, '11:00') }], confidence: 'media', forId: 'mateo', createdAt: past(0, '08:30') },
  { id: 'p6', title: 'Actualizar la descripción de Guarderías Bosque Azul', why: 'La junta quiere abrir cuatro centros.', target: { type: 'org', id: 'bosque' },
    changes: [{ field: 'about', label: 'Descripción', from: 'Seis guarderías.', to: 'Seis guarderías. Quieren llegar a diez en tres años.', value: 'Seis guarderías. Quieren llegar a diez en tres años.', input: 'texto' }],
    evidence: [{ quote: 'La idea es pasar de seis a diez centros.', source: src('reunion', -6), at: past(-6, '10:45') }], confidence: 'alta', forId: 'laura', createdAt: past(-1, '19:00') },
  { id: 'p7', title: 'Adelantar el cierre de «Renovación por un año»', why: 'El contrato actual acaba antes de lo previsto.', target: { type: 'deal', id: 'd-encina-2' },
    changes: [{ field: 'closeDate', label: 'Fecha de cierre', from: say(day(25)), to: say(day(18)), value: day(18), input: 'fecha' }],
    evidence: [{ quote: 'Nos gustaría firmar dos semanas antes de que acabe.', source: src('correo', -2), at: past(-2, '11:15') }], confidence: 'alta', forId: 'iker', createdAt: past(-1, '19:02') },
  { id: 'p8', title: 'Marcar como hecha «Preguntas para pacientes»', why: 'Iker las terminó, pero falta probarlas.', target: { type: 'task', id: 'VEG-14' },
    changes: [{ field: 'status', label: 'Estado', from: 'Por hacer', to: 'Hecha', value: 'done', input: 'texto' }],
    evidence: [{ quote: 'Las preguntas están listas. Son cinco.', source: src('slack', '#vega-clara'), at: past(0, '10:50') }], confidence: 'baja', forId: 'iker', createdAt: past(0, '11:00') },
]

export const asistenteJobs: AsistenteJob[] = [
  { id: 'j1', text: 'Agrupar las 410 respuestas de Mutua Encina', progress: 60, startedAt: past(0, '09:00'), forId: 'iker', projectId: 'encuesta-encina' },
  { id: 'j2', text: 'Comparar los dos proveedores de Lince Rojo', progress: 30, startedAt: past(0, '09:45'), forId: 'carla', projectId: 'web-lince' },
  { id: 'j3', text: 'Revisar los contratos que acaban en 60 días', progress: 85, startedAt: past(0, '10:05'), forId: 'julia', projectId: 'gestion-interna' },
]

const done = (n: number, daysAgo: number, text: string, byId: string, source: AsistenteHistoryItem['source'], result: AsistenteHistoryItem['result'] = 'aceptada'): AsistenteHistoryItem => ({ id: `h${n}`, at: ago(daysAgo), text, byId, source, result })
export const asistenteHistory: AsistenteHistoryItem[] = [
  done(1, 1, 'Nueva oportunidad: renovación de Mutua Encina', 'iker', src('correo', -2)),
  done(2, 3, 'Hoteles Bahía Larga: cinco hoteles', 'laura', src('reunion', -4)),
  done(3, 4, 'Cerrar «Fase 2: urgencias» como ganado', 'laura', src('reunion', -8), 'rechazada'),
  done(4, 6, 'Editorial Faro Verde: contacto de Simón Vela', 'iker', src('correo', -6)),
  done(5, 8, 'Tarea nueva: números de los dos planes', 'andres', src('reunion', -9)),
]

export const drafts: Draft[] = [
  { id: 'b1', forId: 'laura', kind: 'propuesta', title: 'Oferta para Hoteles Bahía Larga', to: 'Helena Costa, Hoteles Bahía Larga', body: 'Objetivo: más reservas directas en cinco hoteles.\n\nIncluye: revisión de la web, del teléfono y de los precios.\nPlazo: 10 semanas.\nImporte: 26.500 €.', projectId: 'gestion-interna', orgId: 'bahia', readyAt: past(0, '08:10') },
  { id: 'b2', forId: 'laura', kind: 'correo', title: 'Respuesta a Silvia Arce sobre urgencias', to: 'Silvia Arce, Hospital Vega Clara', body: 'Hola, Silvia:\n\nProponemos terminar primero las consultas y dejar urgencias para una segunda fase. Así tendréis resultados antes.\n\n¿Lo vemos esta semana?\n\nLaura', projectId: 'procesos-vega', orgId: 'vega', readyAt: past(0, '08:15') },
  { id: 'b3', forId: 'andres', kind: 'acta', title: 'Resumen de las seis entrevistas', body: 'Lo que más se repite: el paciente da sus datos tres veces.\nDónde se espera más: cambio de turno, a las 15:00.\nQué piden: una sola hoja de entrada.', projectId: 'procesos-vega', orgId: 'vega', readyAt: past(-1, '13:30') },
  { id: 'b4', forId: 'carla', kind: 'mensaje', title: 'Mensaje a Rita Campos con los camiones que faltan', to: 'Rita Campos, Transportes Ruta Norte', body: 'Hola, Rita: ya recibimos 9 de los 22 camiones. Te paso la lista de los 13 que faltan. ¿Los puedes revisar hoy?', projectId: 'rutas-norte', orgId: 'ruta', readyAt: past(0, '09:30') },
  { id: 'b5', forId: 'mateo', kind: 'correo', title: 'Correo a Xoel Pazos pidiendo el histórico', to: 'Xoel Pazos, Conservas Marola', body: 'Hola, Xoel:\n\nPara la primera previsión necesitamos las compras de los dos últimos años, por semana. Nos vale el formato que ya tengáis.\n\n¿Lo podemos tener este viernes?\n\nMateo', projectId: 'prevision-marola', orgId: 'marola', readyAt: past(0, '08:50') },
  { id: 'b6', forId: 'julia', kind: 'informe', title: 'Contratos que acaban en los próximos 60 días', body: 'Panadería Sol de Abril: en menos de dos semanas.\nMutua Encina: en unas cinco semanas. La renovación está en marcha.', projectId: 'gestion-interna', readyAt: past(0, '09:05') },
  { id: 'b7', forId: 'iker', kind: 'mensaje', title: 'Volver a hablar con Simón Vela', to: 'Simón Vela, Editorial Faro Verde', body: 'Hola, Simón: gracias por escribir. ¿Te va bien una llamada de 20 minutos esta semana? Me gustaría saber cómo vendéis hoy los 400 títulos.', orgId: 'faro', readyAt: past(0, '09:10') },
]
