/** Norte Consultores: organizaciones, contactos, negocios, contratos e historia. Todo inventado. */
import { contacts as people, contracts as contractRows, deals as dealRows, src, touches } from '../build'
import type { Org } from '../types'

export const orgs: Omit<Org, 'lastContact'>[] = [
  { id: 'vega', name: 'Hospital Vega Clara', sector: 'Salud', city: 'Vega Clara', kind: 'cliente', ownerId: 'laura', contactEveryDays: 14, about: 'Hospital de 200 camas.', facts: [{ label: 'Camas', value: '200', source: src('documento', -27) }, { label: 'Decide', value: 'Silvia Arce, gerente', source: src('reunion', -8) }] },
  { id: 'ruta', name: 'Transportes Ruta Norte', sector: 'Transporte', city: 'Puerto Gris', kind: 'cliente', ownerId: 'carla', contactEveryDays: 7, about: 'Reparto con 60 camiones.', facts: [{ label: 'Camiones', value: '60', source: src('reunion', -24) }] },
  { id: 'prado', name: 'Almacenes Prado', sector: 'Comercio', city: 'Prado Real', kind: 'cliente', ownerId: 'mateo', contactEveryDays: 14, about: '26 tiendas de ropa y hogar.', facts: [{ label: 'Tiendas', value: '26', source: src('documento', -25) }] },
  { id: 'marola', name: 'Conservas Marola', sector: 'Alimentación', city: 'Cabo Marola', kind: 'cliente', ownerId: 'mateo', contactEveryDays: 21, about: 'Fábrica de conservas de pescado.', facts: [{ label: 'Compra anual', value: '1.900 toneladas', source: src('correo', -17) }] },
  { id: 'encina', name: 'Mutua Encina', sector: 'Seguros', city: 'Encinar', kind: 'cliente', ownerId: 'iker', contactEveryDays: 14, about: 'Mutua con 12.000 personas.', facts: [{ label: 'Mutualistas', value: '12.000', source: src('documento', -20) }, { label: 'Renovación', value: 'Quieren seguir un año más', source: src('correo', -2) }] },
  { id: 'bosque', name: 'Guarderías Bosque Azul', sector: 'Educación', city: 'Arboleda', kind: 'cliente', ownerId: 'laura', contactEveryDays: 21, about: 'Seis guarderías.', facts: [{ label: 'Centros', value: '6', source: src('reunion', -34) }] },
  { id: 'sol', name: 'Panadería Sol de Abril', sector: 'Alimentación', city: 'Molino Viejo', kind: 'cliente', ownerId: 'iker', contactEveryDays: 21, about: 'Nueve panaderías.', facts: [{ label: 'Horas extra', value: 'Bajan un 38 %', source: src('documento', -3) }] },
  { id: 'lince', name: 'Deportes Lince Rojo', sector: 'Comercio', city: 'Alto Campo', kind: 'cliente', ownerId: 'carla', contactEveryDays: 21, about: 'Tres tiendas de deporte.', facts: [{ label: 'Tiendas', value: '3', source: src('reunion', -29) }] },
  { id: 'bahia', name: 'Hoteles Bahía Larga', sector: 'Turismo', city: 'Bahía Larga', kind: 'prospecto', ownerId: 'laura', contactEveryDays: 7, about: 'Cinco hoteles. Quieren mejorar las reservas directas.', facts: [{ label: 'Hoteles', value: '5', source: src('reunion', -4) }, { label: 'Fecha de decisión', value: 'En dos semanas', source: src('correo', -1) }] },
  { id: 'cantera', name: 'Piedras La Cantera', sector: 'Industria', city: 'Cantera Honda', kind: 'prospecto', ownerId: 'andres', contactEveryDays: 21, about: 'Fábrica con 80 personas.', facts: [{ label: 'Personas', value: '80', source: src('manual', -9) }] },
  { id: 'faro', name: 'Editorial Faro Verde', sector: 'Cultura', city: 'Villafaro', kind: 'prospecto', ownerId: 'iker', contactEveryDays: 14, about: 'Editorial con 400 títulos.', facts: [{ label: 'Títulos', value: '400', source: src('correo', -6) }] },
  { id: 'lana', name: 'Tejidos Lana Fina', sector: 'Industria', city: 'Telares', kind: 'prospecto', ownerId: 'carla', contactEveryDays: 21, about: 'Fabrica tejidos para 30 marcas.', facts: [{ label: 'Marcas', value: '30', source: src('manual', -26) }] },
  { id: 'noria', name: 'Aguas La Noria', sector: 'Agua', city: 'Norial', kind: 'antiguo cliente', ownerId: 'julia', contactEveryDays: 60, about: 'Un proyecto terminado hace un año.', facts: [{ label: 'Último trabajo', value: 'Organización de la oficina', source: src('crm', -75) }] },
]

export const contacts = [
  ...people('vega', 'vegaclara', [['Silvia Arce', 'Gerente', src('reunion', -8)], ['Jorge Lima', 'Jefe de admisión', src('reunion', -4)]]),
  ...people('ruta', 'rutanorte', [['Manuel Prieto', 'Director de operaciones', src('correo', -2)], ['Rita Campos', 'Sistemas', src('correo', -2)]]),
  ...people('prado', 'almacenesprado', [['Olga Rey', 'Directora de tiendas', src('reunion', -3)]]),
  ...people('marola', 'marola', [['Xoel Pazos', 'Compras', src('correo', -17)]]),
  ...people('encina', 'mutuaencina', [['Ana Robledo', 'Directora de atención', src('correo', -2)]]),
  ...people('bosque', 'bosqueazul', [['Víctor Lamas', 'Presidente', src('reunion', -6)]]),
  ...people('sol', 'soldeabril', [['Paula Trigo', 'Gerente', src('reunion', -9)]]),
  ...people('lince', 'lincerojo', [['Bruno Salas', 'Gerente', src('correo', -10)]]),
  ...people('bahia', 'bahialarga', [['Helena Costa', 'Directora general', src('reunion', -4)], ['Marcos Gil', 'Reservas', src('reunion', -4)]]),
  ...people('cantera', 'lacantera', [['Pilar Roca', 'Gerente', src('manual', -9)]]),
  ...people('faro', 'faroverde', [['Simón Vela', 'Editor', src('correo', -6)]]),
  ...people('lana', 'lanafina', [['Nieves Pardo', 'Producción', src('manual', -26)]]),
  ...people('noria', 'lanoria', [['Fermín Soler', 'Director', src('crm', -75)]]),
]

export const deals = dealRows([
  ['d-bahia', 'Mejorar las reservas directas', 'bahia', 'propuesta', 26500, 'laura', 'Enviar la oferta', 14, 1, src('reunion', -4)],
  ['d-encina-2', 'Renovación por un año', 'encina', 'negociacion', 18000, 'iker', 'Acordar el número de encuestas', 25, 2, src('correo', -2)],
  ['d-vega-2', 'Fase 2: urgencias', 'vega', 'cualificado', 32000, 'laura', 'Esperar al taller', 50, 8, src('reunion', -8)],
  ['d-cantera', 'Organización de turnos', 'cantera', 'cualificado', 12500, 'andres', 'Visitar la fábrica', 38, 12, src('manual', -9)],
  ['d-faro', 'Plan de ventas en línea', 'faro', 'nuevo', 8400, 'iker', 'Primera reunión con Simón Vela', 55, 8, src('correo', -6)],
  ['d-lana', 'Control de la producción', 'lana', 'nuevo', 15500, 'carla', 'Volver a llamar a Nieves Pardo', 70, 37, src('manual', -26)],
  ['d-prado-2', 'Previsión de ventas por tienda', 'prado', 'propuesta', 13800, 'mateo', 'Enseñar el panel antes de hablar de precio', 32, 4, src('reunion', -3)],
  ['d-bosque-2', 'Acompañar la apertura de 4 centros', 'bosque', 'negociacion', 29000, 'laura', 'Esperar la decisión de la junta', 21, 8, src('reunion', -6)],
  ['d-sol-2', 'Revisión cada seis meses', 'sol', 'propuesta', 3600, 'iker', 'Proponerlo en la reunión de cierre', 12, 3, src('reunion', -9)],
  ['d-noria', 'Revisión anual', 'noria', 'nuevo', 5200, 'julia', 'Escribir a Fermín Soler', 80, 45, src('crm', -32)],
  ['d-vega', 'Mapa de procesos', 'vega', 'ganado', 24000, 'laura', 'En marcha', -39, 39, src('documento', -28)],
  ['d-ruta', 'Rutas de reparto', 'ruta', 'ganado', 31000, 'carla', 'En marcha', -35, 35, src('documento', -25)],
  ['d-prado', 'Panel de ventas', 'prado', 'ganado', 22500, 'mateo', 'En marcha', -36, 36, src('documento', -26)],
  ['d-marola', 'Previsión de compras', 'marola', 'ganado', 17000, 'mateo', 'En marcha', -25, 25, src('documento', -18)],
  ['d-encina', 'Encuesta a mutualistas', 'encina', 'ganado', 14500, 'iker', 'En marcha', -29, 29, src('documento', -21)],
  ['d-bosque', 'Plan de tres años', 'bosque', 'ganado', 19800, 'laura', 'En marcha', -48, 48, src('documento', -34)],
  ['d-sol', 'Turnos y horarios', 'sol', 'ganado', 12600, 'iker', 'Entregado', -81, 81, src('documento', -58)],
  ['d-lince-0', 'Campaña de primavera', 'lince', 'perdido', 9000, 'carla', 'Ninguno', -22, 22, src('crm', -16), 'Lo hacen ellos mismos'],
  ['d-faro-0', 'Reorganizar el almacén', 'faro', 'perdido', 7700, 'iker', 'Ninguno', -30, 30, src('crm', -21), 'No era el momento'],
])

export const contracts = contractRows([
  ['k-vega', 'vega', 'procesos-vega', 'Mapa de procesos', -38, 82, 24000, 9600, src('documento', -28)],
  ['k-ruta', 'ruta', 'rutas-norte', 'Rutas de reparto', -34, 116, 31000, 7750, src('documento', -25)],
  ['k-prado', 'prado', 'ventas-prado', 'Panel de ventas', -36, 64, 22500, 13500, src('documento', -26)],
  ['k-marola', 'marola', 'prevision-marola', 'Previsión de compras', -25, 125, 17000, 4250, src('documento', -18)],
  ['k-encina', 'encina', 'encuesta-encina', 'Encuesta a mutualistas', -29, 33, 14500, 8700, src('documento', -21)],
  ['k-bosque', 'bosque', 'plan-bosque', 'Plan de tres años', -48, 72, 19800, 11880, src('documento', -34)],
  ['k-sol', 'sol', 'turnos-sol', 'Turnos y horarios', -81, 12, 12600, 11340, src('documento', -58)],
])
export const invoicedByMonth = [0, 0, 0, 3780, 28840, 34400]

export const touchpoints = [
  ...touches('vega', [[-4, 'reunion', 'andres', 'Última entrevista', 'Jorge Lima explica el turno de noche.'], [-8, 'reunion', 'laura', 'Seguimiento con gerencia', 'Silvia Arce pide incluir urgencias más adelante.']]),
  ...touches('ruta', [[-2, 'correo', 'carla', 'Faltan 22 camiones', 'Rita Campos dice que el aparato no envía datos.'], [-6, 'reunion', 'carla', 'Visita al almacén', 'Manuel Prieto enseña cómo se reparten las rutas.'], [-24, 'reunion', 'carla', 'Arranque', 'Reparten con 60 camiones desde un almacén central.']]),
  ...touches('prado', [[-3, 'reunion', 'mateo', 'Datos cargados', 'Olga Rey confirma las 26 tiendas.']]),
  ...touches('marola', [[-17, 'correo', 'mateo', 'Datos que faltan', 'Xoel Pazos busca el histórico de dos años.']]),
  ...touches('encina', [[-2, 'correo', 'iker', 'Quieren renovar', 'Ana Robledo propone un año más de encuestas.'], [-14, 'reunion', 'iker', 'Preguntas acordadas', 'Ocho preguntas por teléfono.']]),
  ...touches('bosque', [[-6, 'reunion', 'laura', 'Dos planes a la junta', 'Víctor Lamas los lleva a la próxima junta.'], [-34, 'reunion', 'laura', 'Arranque', 'Seis guarderías y planes para abrir más.']]),
  ...touches('sol', [[-9, 'reunion', 'iker', 'Turnos en las 9 tiendas', 'Paula Trigo confirma menos horas extra.']]),
  ...touches('lince', [[-10, 'correo', 'carla', 'Paran hasta elegir proveedor', 'Bruno Salas compara dos opciones.'], [-29, 'reunion', 'carla', 'Arranque', 'Tres tiendas y ninguna venta en línea.']]),
  ...touches('bahia', [[-1, 'correo', 'laura', 'Deciden en dos semanas', 'Helena Costa pide la oferta cuanto antes.'], [-4, 'reunion', 'laura', 'Primera reunión', 'Marcos Gil cuenta cómo llegan las reservas.']]),
  ...touches('cantera', [[-1, 'correo', 'andres', 'Piden precio', 'Pilar Roca quiere un precio el día de la visita.'], [-9, 'llamada', 'andres', 'Primera llamada', 'Pilar Roca tiene problemas con los turnos de tarde.']]),
  ...touches('faro', [[-6, 'correo', 'iker', 'Quieren vender en línea', 'Simón Vela propone una reunión.']]),
  ...touches('lana', [[-26, 'llamada', 'carla', 'Interés inicial', 'Nieves Pardo pide volver a hablar más adelante.']]),
  ...touches('noria', [[-74, 'nota', 'julia', 'Fin del proyecto', 'Proponer una revisión al año.']]),
]
