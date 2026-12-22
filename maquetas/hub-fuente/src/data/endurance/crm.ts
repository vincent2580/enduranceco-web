/** Endurance & Co: organizaciones, contactos, negocios, contratos e historia. Todo inventado. */
import { contacts as people, contracts as contractRows, deals as dealRows, src, touches } from '../build'
import type { Org } from '../types'

export const orgs: Omit<Org, 'lastContact'>[] = [
  { id: 'alcor', name: 'Reformas Alcor', sector: 'Reformas', city: 'Villamar', kind: 'cliente', ownerId: 'vincent', contactEveryDays: 14, about: 'Reformas de vivienda. 8 comerciales.', facts: [{ label: 'Presupuestos al mes', value: '90', source: src('reunion', -35) }, { label: 'Decide', value: 'Pilar Alcor, gerente', source: src('reunion', -35) }] },
  { id: 'brisa', name: 'Clínica Dental Brisa', sector: 'Salud', city: 'Costa Blanca del Sur', kind: 'cliente', ownerId: 'vincent', contactEveryDays: 14, about: 'Tres clínicas y 7 personas en recepción.', facts: [{ label: 'Llamadas nuevas por semana', value: '50', source: src('reunion', -16) }, { label: 'Clínicas', value: '3', source: src('documento', -26) }] },
  { id: 'valmira', name: 'Seguros Valmira', sector: 'Seguros', city: 'Monteclaro', kind: 'cliente', ownerId: 'alejandro', contactEveryDays: 7, about: 'Correduría con 9 oficinas.', facts: [{ label: 'Oficinas', value: '9', source: src('documento', -42) }, { label: 'Decide', value: 'Julián Mora, director', source: src('reunion', -4) }] },
  { id: 'calanueva', name: 'Inmobiliaria Cala Nueva', sector: 'Inmobiliaria', city: 'Playa Honda', kind: 'cliente', ownerId: 'alejandro', contactEveryDays: 7, about: '14 agentes en 2 oficinas.', facts: [{ label: 'Agentes', value: '14', source: src('reunion', -23) }, { label: 'Motivo de las cancelaciones', value: 'Mucho trabajo por las tardes', source: src('correo', -2) }] },
  { id: 'rumbo', name: 'Autoescuela Rumbo Claro', sector: 'Formación', city: 'Alba de Río', kind: 'cliente', ownerId: 'ruben', contactEveryDays: 21, about: 'Cinco centros. 10 personas de atención.', facts: [{ label: 'Centros', value: '5', source: src('documento', -19) }] },
  { id: 'tordesol', name: 'Muebles Tordesol', sector: 'Comercio', city: 'Tordesol', kind: 'cliente', ownerId: 'marina', contactEveryDays: 21, about: 'Cuatro tiendas de muebles.', facts: [{ label: 'Tiendas', value: '4', source: src('reunion', -14) }] },
  { id: 'norteluz', name: 'Ventanas Norteluz', sector: 'Reformas', city: 'Sierra Alta', kind: 'cliente', ownerId: 'vincent', contactEveryDays: 21, about: 'Fabrica e instala ventanas. 6 comerciales.', facts: [{ label: 'Descuento medio', value: 'Baja del 12 % al 7 %', source: src('documento', -2) }] },
  { id: 'pulsoalto', name: 'Gimnasios Pulso Alto', sector: 'Deporte', city: 'Campo Nuevo', kind: 'cliente', ownerId: 'ruben', contactEveryDays: 21, about: '11 gimnasios. Cambian de director comercial.', facts: [{ label: 'Vendedores nuevos al mes', value: '5', source: src('reunion', -29) }] },
  { id: 'tildea', name: 'Software Tildea', sector: 'Tecnología', city: 'Valle Digital', kind: 'prospecto', ownerId: 'vincent', contactEveryDays: 7, about: 'Programa de gestión para talleres. 5 vendedores por teléfono.', facts: [{ label: 'Vendedores', value: '5', source: src('reunion', -3) }, { label: 'Quieren empezar', value: 'El mes que viene', source: src('correo', -1) }] },
  { id: 'orilla', name: 'Viajes Orilla Clara', sector: 'Turismo', city: 'Puerto Nube', kind: 'prospecto', ownerId: 'alejandro', contactEveryDays: 14, about: 'Agencia con 6 oficinas.', facts: [{ label: 'Oficinas', value: '6', source: src('manual', -25) }] },
  { id: 'mirasol', name: 'Energía Mirasol', sector: 'Energía solar', city: 'Llanos del Sol', kind: 'prospecto', ownerId: 'ruben', contactEveryDays: 14, about: 'Instaladores de placas. 12 comerciales en la calle.', facts: [{ label: 'Comerciales', value: '12', source: src('reunion', -5) }] },
  { id: 'almarza', name: 'Bodega Almarza Vieja', sector: 'Alimentación', city: 'Viñas Altas', kind: 'prospecto', ownerId: 'marina', contactEveryDays: 21, about: 'Vende a restaurantes. 4 comerciales.', facts: [{ label: 'Clientes', value: '300 restaurantes', source: src('correo', -8) }] },
  { id: 'letras', name: 'Academia Cinco Letras', sector: 'Formación', city: 'Plaza Mayor', kind: 'antiguo cliente', ownerId: 'elisa', contactEveryDays: 60, about: 'Hicieron un taller el año pasado.', facts: [{ label: 'Último trabajo', value: 'Taller de un día', source: src('crm', -70) }] },
]

export const contacts = [
  ...people('alcor', 'reformas-alcor', [['Pilar Alcor', 'Gerente', src('reunion', -35)], ['Nico Baena', 'Jefe de ventas', src('reunion', -10)]]),
  ...people('brisa', 'dentalbrisa', [['Laura Merino', 'Directora', src('reunion', -5)], ['Sonia Gil', 'Responsable de recepción', src('reunion', -5)]]),
  ...people('valmira', 'segurosvalmira', [['Julián Mora', 'Director', src('reunion', -4)], ['Rosa Entrena', 'Oficinas', src('correo', -2)]]),
  ...people('calanueva', 'calanueva', [['Carlos Vega', 'Director comercial', src('correo', -2)]]),
  ...people('rumbo', 'rumboclaro', [['Isabel Neira', 'Gerente', src('reunion', -7)]]),
  ...people('tordesol', 'tordesol', [['Martín Oses', 'Jefe de tiendas', src('reunion', -3)]]),
  ...people('norteluz', 'norteluz', [['Eva Lozano', 'Gerente', src('correo', -1)], ['Raúl Pons', 'Comercial', src('reunion', -8)]]),
  ...people('pulsoalto', 'pulsoalto', [['Diana Roca', 'Personas', src('correo', -12)]]),
  ...people('tildea', 'tildea', [['Óscar Beltrán', 'Director', src('correo', -1)], ['Irene Mas', 'Jefa de ventas', src('reunion', -3)]]),
  ...people('orilla', 'orillaclara', [['Amparo Ruiz', 'Gerente', src('manual', -25)]]),
  ...people('mirasol', 'energiamirasol', [['Félix Duarte', 'Director comercial', src('reunion', -5)]]),
  ...people('almarza', 'almarzavieja', [['Lola Almarza', 'Ventas', src('correo', -8)]]),
  ...people('letras', 'cincoletras', [['Mario Sanz', 'Director', src('crm', -70)]]),
]

export const deals = dealRows([
  ['d-tildea', 'Formación comercial por teléfono', 'tildea', 'propuesta', 7800, 'vincent', 'Enviar la propuesta', 12, 1, src('reunion', -3)],
  ['d-mirasol', 'Programa de cierre, 12 comerciales', 'mirasol', 'cualificado', 14500, 'ruben', 'Acompañar a dos comerciales un día', 30, 5, src('reunion', -5)],
  ['d-valmira-2', 'Seguimiento anual de las 9 oficinas', 'valmira', 'negociacion', 16800, 'alejandro', 'Hablar del precio con Julián Mora', 22, 4, src('reunion', -4)],
  ['d-alcor-2', 'Segundo grupo: jefes de obra', 'alcor', 'cualificado', 6400, 'vincent', 'Preguntar tras la sesión 4', 40, 10, src('reunion', -10)],
  ['d-orilla', 'Consultoría de ventas', 'orilla', 'nuevo', 9200, 'alejandro', 'Volver a llamar a Amparo Ruiz', 60, 35, src('manual', -25)],
  ['d-almarza', 'Guion para vender a restaurantes', 'almarza', 'nuevo', 4300, 'marina', 'Primera llamada con Lola Almarza', 45, 11, src('correo', -8)],
  ['d-norteluz-2', 'Sesiones de repaso', 'norteluz', 'propuesta', 2900, 'vincent', 'Enviar junto al informe final', 15, 2, src('correo', -1)],
  ['d-brisa-2', 'Formación para dos clínicas nuevas', 'brisa', 'negociacion', 5600, 'vincent', 'Confirmar fechas de apertura', 28, 6, src('reunion', -5)],
  ['d-tordesol-2', 'Práctica mensual en tienda', 'tordesol', 'cualificado', 4800, 'marina', 'Esperar al guion final', 50, 4, src('reunion', -3)],
  ['d-letras', 'Taller de repaso', 'letras', 'nuevo', 1800, 'elisa', 'Escribir a Mario Sanz', 75, 50, src('crm', -30)],
  ['d-alcor', 'Programa de cierre', 'alcor', 'ganado', 11900, 'vincent', 'En marcha', -51, 51, src('documento', -36)],
  ['d-valmira', 'Consultoría de ventas', 'valmira', 'ganado', 21000, 'alejandro', 'En marcha', -60, 60, src('documento', -42)],
  ['d-rumbo', 'Formación comercial', 'rumbo', 'ganado', 8700, 'ruben', 'En marcha', -27, 27, src('documento', -19)],
  ['d-tordesol', 'Guion de venta en tienda', 'tordesol', 'ganado', 5200, 'marina', 'En marcha', -20, 20, src('documento', -14)],
  ['d-brisa', 'Formación de recepción', 'brisa', 'ganado', 6800, 'vincent', 'En marcha', -37, 37, src('documento', -26)],
  ['d-calanueva', 'Proceso comercial', 'calanueva', 'ganado', 9500, 'alejandro', 'En marcha', -33, 33, src('documento', -23)],
  ['d-norteluz', 'Cierre sin descuentos', 'norteluz', 'ganado', 10400, 'vincent', 'Terminado', -99, 99, src('documento', -70)],
  ['d-orilla-0', 'Taller de un día', 'orilla', 'perdido', 1600, 'alejandro', 'Ninguno', -35, 35, src('manual', -25), 'Buscaban algo más largo'],
  ['d-pulso-web', 'Curso en línea para 11 gimnasios', 'pulsoalto', 'perdido', 6900, 'ruben', 'Ninguno', -17, 17, src('correo', -12), 'Cambio de director'],
])

export const contracts = contractRows([
  ['k-alcor', 'alcor', 'cierre-alcor', 'Programa de cierre', -50, 38, 11900, 7140, src('documento', -36)],
  ['k-brisa', 'brisa', 'recepcion-brisa', 'Formación de recepción', -37, 85, 6800, 3400, src('documento', -26)],
  ['k-valmira', 'valmira', 'consultoria-valmira', 'Consultoría de ventas', -59, 92, 21000, 12600, src('documento', -42)],
  ['k-calanueva', 'calanueva', 'proceso-calanueva', 'Proceso comercial', -33, 100, 9500, 2375, src('documento', -23)],
  ['k-rumbo', 'rumbo', 'formacion-rumbo', 'Formación comercial', -27, 78, 8700, 2900, src('documento', -19)],
  ['k-tordesol', 'tordesol', 'guion-tordesol', 'Guion de venta en tienda', -20, 72, 5200, 1560, src('documento', -14)],
  ['k-norteluz', 'norteluz', 'cierre-norteluz', 'Cierre sin descuentos', -99, 18, 10400, 9360, src('documento', -70)],
])
export const invoicedByMonth = [0, 0, 3120, 3120, 14540, 18555]

export const touchpoints = [
  ...touches('alcor', [[-3, 'llamada', 'vincent', 'Presupuestos aceptados', 'Pilar Alcor dice que este mes cierran uno de cada cuatro.'], [-10, 'reunion', 'marina', 'Sesión 3', 'Asisten los 8. Falta práctica con el precio.'], [-30, 'reunion', 'marina', 'Sesión 1', 'Primer día con el equipo.'], [-35, 'reunion', 'vincent', 'Arranque con la gerencia', 'Entregan 90 presupuestos al mes. Decide Pilar Alcor.']]),
  ...touches('brisa', [[-5, 'reunion', 'vincent', 'Guion en las 3 clínicas', 'Sonia Gil lo ve útil. Abren dos clínicas más.'], [-16, 'reunion', 'vincent', 'Primera sesión', 'Recepción practica la primera llamada.']]),
  ...touches('valmira', [[-1, 'correo', 'alejandro', 'Una visita por trimestre', 'Julián Mora lo pide para el año que viene. Nombra un responsable nuevo.'], [-2, 'correo', 'alejandro', 'Fechas para la visita', 'Rosa Entrena propone esta semana.'], [-4, 'reunion', 'alejandro', 'Segunda sesión', 'Siete de nueve oficinas ya usan el proceso.'], [-13, 'correo', 'alejandro', 'Seguimiento de los lunes', 'Julián Mora acepta 15 minutos cada lunes.']]),
  ...touches('calanueva', [[-2, 'correo', 'alejandro', 'Cancelan otra vez', 'Carlos Vega pide hablar. Las tardes no les van bien.'], [-14, 'reunion', 'alejandro', 'Primera sesión', 'Vienen 9 de 14 agentes.'], [-23, 'reunion', 'alejandro', 'Arranque', '14 agentes en 2 oficinas. Tardan en contestar a los propietarios.']]),
  ...touches('rumbo', [[-7, 'reunion', 'ruben', 'Avance de las llamadas', 'Isabel Neira pide ejemplos concretos.']]),
  ...touches('tordesol', [[-3, 'reunion', 'ruben', 'Visita a dos tiendas', 'Martín Oses quiere el guion en una tarjeta.'], [-14, 'reunion', 'marina', 'Arranque', 'Cuatro tiendas y formas distintas de atender.']]),
  ...touches('norteluz', [[-1, 'correo', 'vincent', 'Sesiones de repaso', 'Eva Lozano pide precio para dos sesiones más.'], [-8, 'reunion', 'vincent', 'Última sesión', 'El descuento medio baja del 12 % al 7 %.']]),
  ...touches('pulsoalto', [[-12, 'correo', 'ruben', 'Cambio de director', 'Diana Roca pide esperar.'], [-29, 'reunion', 'ruben', 'Arranque', 'Entran 5 vendedores nuevos al mes.']]),
  ...touches('tildea', [[-1, 'correo', 'vincent', 'Quieren empezar pronto', 'Óscar Beltrán pide la propuesta esta semana.'], [-3, 'reunion', 'vincent', 'Primera reunión', 'Irene Mas explica cómo venden por teléfono.']]),
  ...touches('orilla', [[-25, 'llamada', 'alejandro', 'Quieren algo más largo', 'Amparo Ruiz pide una consultoría, no un taller.']]),
  ...touches('mirasol', [[-1, 'correo', 'ruben', 'Piden precio', 'Félix Duarte pregunta cuánto costaría para los 12 comerciales.'], [-5, 'reunion', 'ruben', 'Primera reunión', 'Félix Duarte quiere menos cancelaciones tras la firma.']]),
  ...touches('almarza', [[-8, 'correo', 'marina', 'Nos escriben desde la web', 'Lola Almarza vende a 300 restaurantes.']]),
  ...touches('letras', [[-68, 'nota', 'elisa', 'Fin del taller', 'Buena valoración. Proponer repaso.']]),
]
