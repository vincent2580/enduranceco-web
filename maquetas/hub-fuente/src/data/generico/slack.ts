/** Norte Consultores: canales y mensajes de Slack. Todo inventado. */
import { chat } from '../build'
import type { Channel } from '../types'

const all = ['laura', 'andres', 'carla', 'mateo', 'julia', 'iker', 'asistente']
export const channels: Channel[] = [
  { id: 'general', name: 'general', topic: 'Lo que interesa a todos', memberIds: all },
  { id: 'vega', name: 'vega-clara', topic: 'Mapa de procesos', memberIds: ['laura', 'andres', 'iker', 'asistente'], projectId: 'procesos-vega' },
  { id: 'ruta', name: 'ruta-norte', topic: 'Rutas de reparto', memberIds: ['laura', 'carla', 'mateo', 'asistente'], projectId: 'rutas-norte' },
  { id: 'prado', name: 'almacenes-prado', topic: 'Panel de ventas', memberIds: ['mateo', 'carla', 'laura', 'asistente'], projectId: 'ventas-prado' },
  { id: 'ofertas', name: 'ofertas', topic: 'Clientes nuevos y ofertas', memberIds: all, projectId: 'gestion-interna' },
  { id: 'administracion', name: 'administracion', topic: 'Contratos, facturas y vacaciones', memberIds: ['laura', 'julia', 'iker', 'andres', 'carla', 'mateo', 'asistente'] },
  { id: 'direccion', name: 'direccion', topic: 'Personas y cuentas', memberIds: ['laura', 'julia', 'asistente'], private: true },
]

export const messages = [
  ...chat('general', [
    [-4, '09:10', 'laura', 'Buenos días. Esta semana: taller en Vega Clara y panel de Prado en pruebas.', { reactions: [['Bien', 4]] }],
    [-3, '09:05', 'asistente', 'Resumen de la mañana enviado.'],
    [-3, '13:40', 'iker', 'Panadería Sol de Abril baja un 38 % las horas extra.', { reactions: [['Bien', 6]] }],
    [-2, '10:00', 'julia', 'La sala 1 está ocupada el jueves por la tarde.'],
    [-1, '09:20', 'andres', 'Las seis entrevistas de Vega Clara están resumidas.'],
    [-1, '17:30', 'laura', 'Desde ahora, dos personas revisan cada oferta. Gracias a todos.'],
    [0, '08:00', 'asistente', 'Buenos días. El resumen de hoy está en la Cabina.'],
    [0, '09:25', 'julia', 'Hoy por la tarde no estoy. Lo urgente de facturas, a @{iker}.', { reply: 'De acuerdo, yo me encargo.' }],
    [0, '10:35', 'mateo', '@{laura} estoy en tres proyectos esta semana. ¿Lo hablamos?', { reply: 'Sí. Mañana después del repaso diario.' }],
  ]),
  ...chat('vega', [
    [-8, '13:00', 'laura', 'Silvia Arce quiere incluir urgencias. Le he dicho que lo pensamos.'],
    [-5, '12:15', 'andres', 'Faltan dos entrevistas, las del turno de noche.'],
    [-4, '10:20', 'andres', 'Entrevistas terminadas.', { reactions: [['Bien', 3]] }],
    [-2, '13:10', 'andres', '@{laura} ¿puede entrar urgencias en esta fase? Serían cuatro semanas más.', { reply: 'Ahora no. Lo proponemos como fase 2.' }],
    [-1, '11:30', 'andres', '@{iker} ¿tienes las preguntas para pacientes?', { taskId: 'VEG-14', reply: 'Las termino mañana por la mañana.' }],
    [-1, '13:32', 'asistente', 'He dejado el resumen de las seis entrevistas en el proyecto.', { projectId: 'procesos-vega' }],
    [0, '09:42', 'andres', '@{laura} orden del día del taller, para revisar.', { taskId: 'VEG-13', reply: 'Lo veo bien. Añade 10 minutos de descanso.' }],
    [0, '10:50', 'iker', '@{andres} las preguntas están listas. Son cinco.', { taskId: 'VEG-14', reply: 'Gracias. Las pruebo hoy con dos personas.' }],
  ]),
  ...chat('ruta', [
    [-6, '14:00', 'carla', 'Visita al almacén hecha. Las rutas se deciden a mano cada mañana.'],
    [-3, '17:02', 'asistente', 'No llegan datos de 22 de los 60 camiones.'],
    [-2, '09:35', 'carla', 'Rita Campos dice que el aparato de esos camiones no envía datos.', { replies: [[-2, '09:50', 'mateo', '¿Podemos leerlos a mano?'], [-2, '09:58', 'carla', 'Sí, pero tardan dos días.']] }],
    [-2, '12:48', 'carla', 'Abro RUT-21 para esto.', { taskId: 'RUT-21' }],
    [-1, '10:10', 'mateo', 'La zona sur está completa. Se puede empezar por ahí.'],
    [-1, '16:30', 'carla', '@{laura} ¿seguimos solo con la zona sur?', { taskId: 'RUT-23', reply: 'Sí. Empezad por la zona sur y sumamos el resto después.' }],
    [0, '09:22', 'mateo', '@{carla} te dejo la lista de camiones para revisar.', { taskId: 'RUT-21', reply: 'La miro ahora y llamo a Rita.' }],
    [0, '11:05', 'carla', '9 de los 22 camiones ya envían datos.', { reactions: [['Bien', 2]] }],
  ]),
  ...chat('prado', [
    [-9, '10:00', 'mateo', 'Diseño del panel aprobado por Olga Rey.'],
    [-5, '12:15', 'mateo', 'Las ventas se cargan solas cada noche.'],
    [-3, '11:35', 'mateo', 'Las 26 tiendas están cargadas.', { reactions: [['Bien', 3]] }],
    [-3, '15:15', 'mateo', '@{laura} ¿cada encargado ve solo su tienda?', { reply: 'Solo su tienda, con la media del grupo.' }],
    [-2, '10:30', 'carla', 'Dos tiendas enviaron los datos tarde. Lo miro.', { taskId: 'PRA-32' }],
    [-1, '15:15', 'carla', '@{mateo} los encargados preguntan si verán otras tiendas.', { reply: 'Está por decidir. Te digo algo hoy.' }],
    [-1, '16:12', 'mateo', 'Ahora hay un aviso cuando una tienda no envía datos.'],
    [0, '09:57', 'mateo', 'Vista de dirección lista para revisar.', { taskId: 'PRA-31' }],
  ]),
  ...chat('ofertas', [
    [-6, '15:45', 'iker', 'Simón Vela, de Editorial Faro Verde, propone una reunión.'],
    [-4, '12:35', 'laura', 'Primera reunión con Hoteles Bahía Larga. Cinco hoteles y pocas reservas directas.', { taskId: 'NOR-41' }],
    [-3, '10:15', 'mateo', 'Olga Rey pregunta por la previsión por tienda. Puede ser otra oferta.'],
    [-1, '09:50', 'laura', 'Helena Costa pide la oferta. Deciden en dos semanas.', { replies: [[-1, '10:05', 'iker', 'Te ayudo con la parte de reservas.']] }],
    [-1, '10:45', 'iker', '@{laura} con 26.500 € cubrimos diez semanas. ¿La enviamos hoy?', { taskId: 'NOR-41', reply: 'La leo esta mañana y la enviamos hoy.' }],
    [-1, '13:00', 'andres', 'Pilar Roca, de Piedras La Cantera, me enseña la fábrica este mes.'],
    [0, '09:15', 'asistente', 'Llevamos más de 30 días sin hablar con Nieves Pardo, de Tejidos Lana Fina.'],
    [0, '10:20', 'iker', 'En la reunión de cierre propongo a Sol de Abril una revisión cada seis meses.', { taskId: 'SOL-18' }],
  ]),
  ...chat('administracion', [
    [-7, '09:30', 'julia', 'Recordad subir los gastos antes del viernes.'],
    [-5, '16:00', 'iker', 'Subidos.'],
    [-3, '10:05', 'julia', 'Enviadas las 6 facturas del mes.', { taskId: 'NOR-40', reactions: [['Gracias', 3]] }],
    [-2, '11:25', 'iker', 'Mutua Encina quiere renovar un año. @{julia} ¿preparas el contrato?', { taskId: 'NOR-42', reply: 'Sí, lo tengo mañana.' }],
    [-1, '12:00', 'julia', '@{laura} renovación de Encina: 18.000 € al año. ¿La apruebas?', { taskId: 'NOR-42', reply: 'Aprobada, con pago cada tres meses.' }],
    [-1, '12:30', 'asistente', 'El contrato de Panadería Sol de Abril acaba en menos de dos semanas.'],
    [-1, '17:20', 'iker', '@{julia} ¿miras las llamadas del mes?', { taskId: 'ENC-17', reply: 'Mañana a primera hora.' }],
    [0, '10:16', 'julia', '@{iker} falta que mires la última factura de Sol de Abril.', { taskId: 'SOL-19', reply: 'Está bien. Envíala después de la reunión de cierre.' }],
  ]),
  ...chat('direccion', [
    [-9, '09:00', 'laura', 'Este canal es solo para nosotras dos: personas y cuentas.'],
    [-6, '16:20', 'julia', 'El mes va bien. Todas las facturas están enviadas o preparadas.'],
    [-5, '11:00', 'laura', 'Mateo pide ayuda con los datos. Lo dejo como decisión en la Cabina.'],
    [-4, '09:40', 'julia', 'Si buscamos a alguien, sería media jornada.', { reactions: [['De acuerdo', 1]] }],
    [-2, '17:30', 'asistente', 'Quedan 4 facturas sin cobrar. La lista tiene fecha y contacto.'],
    [-1, '12:20', 'julia', '@{laura} te dejo los gastos del equipo para aprobar.', { reply: 'Los miro hoy y te digo.' }],
    [-1, '18:00', 'laura', 'Lo vemos en las cuentas del mes.'],
    [0, '09:10', 'asistente', 'Dos contratos acaban en los próximos 60 días. El resumen está preparado.'],
  ]),
]
