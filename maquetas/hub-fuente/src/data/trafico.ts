/** Datos de «Tráfico»: redes, ideas, piezas, contactos y cifras. TODO es inventado. Las fechas se calculan desde hoy. */
import { ago, day, TODAY, toDay, wd } from './build'
import type { ActivityEvent, Day, Deal, ISO, StageId, Servicio } from './types'

export type NetId = 'linkedin' | 'instagram' | 'youtube' | 'tiktok' | 'facebook' | 'x'
export const NETS: { id: NetId; name: string; short: string; limit: number }[] = [
  { id: 'linkedin', name: 'LinkedIn', short: 'in', limit: 3000 },
  { id: 'instagram', name: 'Instagram', short: 'IG', limit: 2200 },
  { id: 'youtube', name: 'YouTube', short: 'YT', limit: 5000 },
  { id: 'tiktok', name: 'TikTok', short: 'TT', limit: 2200 },
  { id: 'facebook', name: 'Facebook', short: 'f', limit: 5000 },
  { id: 'x', name: 'X', short: 'X', limit: 280 },
]
export const netOf = (id: NetId) => NETS.find((n) => n.id === id)!

/** Qué quiere mejorar quien descarga el ebook, y qué se le ofrece después. */
export type Interest = 'vender' | 'tiempo' | 'equipo'
export const INTERESTS: Record<Interest, { label: string; offer: string; steps: { when: string; title: string; text: string }[] }> = {
  vender: {
    label: 'Vender mejor', offer: 'Curso',
    steps: [
      { when: 'Día 3', title: 'Un ejercicio del ebook', text: 'Una objeción real y cómo contestarla.' },
      { when: 'Día 7', title: 'El curso', text: 'Qué se aprende y para quién es.' },
    ],
  },
  tiempo: {
    label: 'Quitarme tareas repetidas', offer: 'CRM a medida',
    steps: [
      { when: 'Día 3', title: 'Guía para automatizar una tarea', text: 'Una tarea de su negocio, paso a paso.' },
      { when: 'Día 7', title: 'El CRM a medida', text: 'Una demo con un caso parecido al suyo.' },
    ],
  },
  equipo: {
    label: 'Formar a mi equipo', offer: 'Taller',
    steps: [
      { when: 'Día 3', title: 'Tres dinámicas para el equipo', text: 'Para probar en la próxima reunión.' },
      { when: 'Día 7', title: 'El taller', text: 'Una llamada de 15 minutos para ver si encaja.' },
    ],
  },
}
export const EBOOK = 'Las etapas de una venta, de 0 a 100'

// --- Fotos -----------------------------------------------------------------------------------------------------------
export type MediaKind = 'propio' | 'stock' | 'ia'
export interface Media {
  id: string
  name: string
  src: string
  kind: MediaKind
  video?: boolean
}
const foto = (id: string, name: string, kind: MediaKind, file: string): Media => ({ id, name, kind, src: `/shared/img/${file}.webp` })
/** Imágenes que ya están en la web. Aquí hacen de banco de muestra. */
export const MEDIA: Media[] = [
  foto('taller', 'Taller con el equipo', 'propio', 'realista-taller-equipo-1024'),
  foto('charla', 'Charla en el escenario', 'propio', 'realista-charla-escenario-1024'),
  foto('ruta', 'Hoja de ruta en la mesa', 'propio', 'realista-hoja-de-ruta-mesa-1024'),
  foto('crm', 'CRM en el portátil', 'propio', 'realista-crm-portatil-1280'),
  foto('ebook', 'Ebook en la tableta', 'propio', 'realista-ebook-curso-1024'),
  foto('manos', 'Apretón de manos', 'stock', 'realista-apreton-de-manos-1280'),
  foto('calma', 'Barco en calma', 'stock', 'realista-mar-en-calma-1024'),
  foto('tormenta', 'Barco en la tormenta', 'stock', 'realista-tormenta-1024'),
  foto('hielo', 'Barco entre el hielo', 'stock', 'realista-barco-entre-hielo-1280'),
  foto('nudo', 'Cabo y nudo', 'stock', 'realista-cabo-nudo-1280'),
]
/** Lo que «crea» la IA en la demo: dibujos que ya existían. */
export const MEDIA_IA: Media[] = [
  foto('ia-remos', 'Dibujo: tripulación', 'ia', 'quien-comercial-1024'),
  foto('ia-mesa', 'Dibujo: conversación de venta', 'ia', 'roleplay-1024'),
  foto('ia-ponente', 'Escena: ponente', 'ia', 'realista-charla-ponente-1280'),
]

// --- Piezas ----------------------------------------------------------------------------------------------------------
export type Format = 'vertical' | 'horizontal' | 'carrusel'
export const FORMATS: Record<Format, { label: string; hint: string; ratio: number }> = {
  vertical: { label: 'Vídeo vertical', hint: '9:16', ratio: 9 / 16 },
  horizontal: { label: 'Vídeo horizontal', hint: '16:9', ratio: 16 / 9 },
  carrusel: { label: 'Carrusel', hint: '4:5', ratio: 4 / 5 },
}
export type PieceStatus = 'guion' | 'montaje' | 'revision' | 'programada' | 'publicada'
export type TextStyle = 'limpio' | 'franja' | 'cian'
export interface Scene {
  id: string
  /** Papel de la escena: gancho, situación, idea… */
  role: string
  sec: number
  see: string
  say: string
  /** Texto en pantalla y dónde va (centro, en % del lienzo). */
  text: string
  x: number
  y: number
  size: 's' | 'm' | 'l'
  style: TextStyle
  mediaId: string
  /** Encuadre horizontal de la foto, 0 a 100. */
  frame: number
}
export interface Piece {
  id: string
  title: string
  format: Format
  nets: NetId[]
  status: PieceStatus
  /** 0 o 1: quién la lleva, de los dos primeros del equipo. */
  owner: 0 | 1
  scenes: Scene[]
  captions: Partial<Record<NetId, string>>
  date: Day | null
  time: string
  /** Oferta a la que lleva. Si falta, el ebook. */
  offer?: string
  /** Solo publicadas. */
  stats?: { reach: number; visits: number; leads: number }
}

export const CTA = 'Descarga el ebook gratis'
let n = 0
export const sceneId = () => `esc-${++n}`
const ROLES = ['Gancho', 'Situación', 'La idea', 'Ejemplo', 'Cierre']
const SECS = [3, 8, 12, 16, 5]
/** Guion de cinco escenas: gancho, situación, idea, ejemplo y una sola llamada a la acción. */
export function script(lines: [say: string, text: string, see: string, mediaId: string][]): Scene[] {
  const all: typeof lines = [...lines, ['Tienes el método entero en el ebook. Es gratis y el enlace está en el perfil.', CTA, 'Portada del ebook en la tableta', 'ebook']]
  return all.map(([say, text, see, mediaId], i) => ({
    id: sceneId(), role: ROLES[i] ?? `Escena ${i + 1}`, sec: SECS[i] ?? 6, say, text, see, mediaId, x: 50, y: i === 0 ? 40 : 74, size: i === 0 ? 'l' : 'm', style: i === all.length - 1 ? 'cian' : i === 0 ? 'limpio' : 'franja', frame: 50,
  }))
}
/** Texto del post para cada red, a partir del guion. */
export function captionsFor(nets: NetId[], hook: string, idea: string): Partial<Record<NetId, string>> {
  const long = `${hook}\n\n${idea}\n\n¿Cómo lo haces tú? Te leo en los comentarios.\n\n${CTA}: enlace en el perfil.\n\n#ventas #formacioncomercial`
  return Object.fromEntries(nets.map((id) => [id, id === 'x' ? `${hook}\n\n${CTA}: enlace en el perfil.` : id === 'youtube' ? `${idea}\n\n${CTA}: enlace en la descripción.` : long]))
}

export interface Idea {
  id: string
  title: string
  hook: string
  /** Por qué ahora. */
  why: string
  signal: 'sube' | 'nuevo' | 'constante' | 'vuestra'
  nets: NetId[]
  format: Format
  interest: Interest
  lines: Parameters<typeof script>[0]
  /** Oferta a la que lleva. Si falta, el ebook. */
  offer?: string
}

export type LeadStage = StageId
export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  net: NetId
  pieceId: string | null
  interest: Interest
  /** Marcó la casilla para recibir ofertas. */
  consent: boolean
  at: ISO
  status: 'nuevo' | 'seguimiento' | 'hablando' | 'clientes' | 'perdido'
  /** Servicio que le interesa. */
  product: Servicio
  /** Etapa en «Leads», cuando dice más que el estado. */
  stage?: LeadStage
  /** Formulario que rellenó. Si falta, el del ebook. */
  form?: string
  formName?: string
  /** Lo que contestó. */
  answers?: string[]
  /** Llegó por un anuncio. */
  paid?: boolean
  /** Añadido a mano: no ha pasado por el ebook. */
  manual?: true
  /** Lo que se cambia en su ficha, como en la de cliente. */
  ficha?: Record<string, unknown>
  deal?: Partial<Deal>
  log?: ActivityEvent[]
}

const LINES = {
  pensar: [
    ['Te ha dicho «me lo tengo que pensar». No cuelgues todavía.', '«Me lo tengo que pensar»', 'Uno vende, el otro hace de cliente. Plano medio.', 'manos'],
    ['Casi todos contestamos «vale, te llamo la semana que viene». Y ahí se enfría.', 'Aquí se enfría la venta', 'El comercial guarda los papeles.', 'taller'],
    ['Pregunta qué parte tiene que pensar. Si hay una duda, sale. Si no la hay, también lo sabrás.', '¿Qué parte tienes que pensar?', 'A cámara, plano corto.', 'charla'],
    ['—Me lo tengo que pensar. —Claro. ¿Es por el precio o por el plazo? —Por el plazo. —Pues vamos a verlo ahora.', '¿Precio o plazo?', 'La misma escena, a dos voces.', 'manos'],
  ],
  frio: [
    ['Tienes diez segundos antes de que te cuelguen. Úsalos así.', 'Tienes 10 segundos', 'Teléfono en la mano, plano corto.', 'nudo'],
    ['La mayoría empieza por quién es y qué vende. Al otro lado aún no hay motivo para escuchar.', 'No empieces por ti', 'Dos personas en la mesa.', 'taller'],
    ['Di por qué le llamas a él, hoy. Una frase. Y pide permiso para seguir.', 'Por qué a él, por qué hoy', 'A cámara.', 'charla'],
    ['—He visto que abrís oficina en Getafe. ¿Tienes un minuto? —Dime.', '«¿Tienes un minuto?»', 'Llamada a dos voces.', 'ruta'],
  ],
  precio: [
    ['Si lo primero que haces es bajar el precio, el problema no era el precio.', 'No era el precio', 'A cámara, plano corto.', 'tormenta'],
    ['El cliente dice «es caro» y corremos a por el descuento.', '«Es caro»', 'Reunión con el equipo.', 'taller'],
    ['Pregunta con qué lo compara. Hasta entonces no sabes si es caro o si no se ha entendido.', '¿Comparado con qué?', 'Hoja de ruta en la mesa.', 'ruta'],
    ['—Es caro. —¿Comparado con qué? —Con lo que pago ahora. —¿Y qué te está costando seguir igual?', '¿Y seguir igual?', 'A dos voces.', 'manos'],
  ],
  tarea: [
    ['Tu equipo copia los mismos datos cada tarde. Esa tarea ya no hace falta.', 'Esto ya no hace falta', 'Pantalla del portátil.', 'crm'],
    ['Entra un correo, alguien lo apunta en una hoja y otro lo pasa al CRM.', 'Correo, hoja, CRM', 'Manos escribiendo.', 'ruta'],
    ['Elige una sola tarea. La que se repite igual todos los días. Empieza por esa.', 'Elige una sola tarea', 'A cámara.', 'charla'],
    ['El correo entra y la ficha se crea sola. El comercial solo revisa y llama.', 'Tú revisas y llamas', 'El CRM con datos inventados.', 'crm'],
  ],
  visita: [
    ['Cinco minutos antes de entrar. Esto es lo que miro.', '5 minutos antes', 'Llegando a la oficina del cliente.', 'ruta'],
    ['Entrar sin preparar nada se nota en la primera pregunta.', 'Se nota', 'Mesa de reunión.', 'taller'],
    ['Tres cosas: qué quiere, qué le frena y qué le voy a pedir al salir.', 'Qué quiere · qué le frena · qué le pido', 'Cuaderno con tres líneas.', 'ruta'],
    ['En esta visita, lo que pedí al salir fue una segunda fecha. Y salí con ella.', 'Sal con una fecha', 'Apretón de manos.', 'manos'],
  ],
  nuevo: [
    ['La primera semana de un comercial nuevo no se mide en ventas.', 'No midas ventas', 'Equipo en la sala.', 'taller'],
    ['Si solo miras el resultado, no verás dónde se atasca.', '¿Dónde se atasca?', 'Barco entre el hielo.', 'hielo'],
    ['Mira si pregunta antes de contar. Si escucha. Y si vuelve a llamar.', 'Pregunta · escucha · vuelve', 'A cámara.', 'charla'],
    ['Siéntate a su lado en tres llamadas. Aprenderás más que con un informe.', 'Tres llamadas a su lado', 'Dos personas en la mesa.', 'ruta'],
  ],
} satisfies Record<string, Idea['lines']>

const ALL: NetId[] = NETS.map((x) => x.id)
const piece = (id: string, title: string, key: keyof typeof LINES, status: PieceStatus, owner: 0 | 1, nets: NetId[], format: Format, date: Day | null, time = '09:00', stats?: Piece['stats']): Piece => ({
  id, title, status, owner, nets, format, date, time, stats, scenes: script(LINES[key]), captions: captionsFor(nets, LINES[key][0][0], LINES[key][2][0]),
})
export const PIECES = (): Piece[] => [
  piece('p-visita', 'Preparar una visita en cinco minutos', 'visita', 'guion', 1, ['linkedin', 'instagram'], 'carrusel', null),
  piece('p-nuevo', 'La primera semana de un comercial', 'nuevo', 'guion', 0, ['linkedin', 'youtube'], 'horizontal', null),
  piece('p-tarea', 'La tarea que tu equipo repite cada tarde', 'tarea', 'montaje', 1, ['linkedin', 'instagram', 'youtube'], 'vertical', null),
  piece('p-pensar', '«Me lo tengo que pensar»', 'pensar', 'revision', 1, ['instagram', 'tiktok', 'youtube', 'linkedin'], 'vertical', null),
  piece('p-precio', 'Si bajas el precio, no era el precio', 'precio', 'programada', 0, ['linkedin', 'facebook', 'x'], 'vertical', wd(1), '09:00'),
  piece('p-frio', 'Los diez primeros segundos en frío', 'frio', 'programada', 1, ALL, 'vertical', wd(4), '13:30'),
  piece('p-p1', 'Tres preguntas antes de presentar', 'visita', 'publicada', 0, ['linkedin', 'instagram'], 'carrusel', day(-5), '09:00', { reach: 6240, visits: 148, leads: 14 }),
  piece('p-p2', '«Es caro», a dos voces', 'precio', 'publicada', 1, ['tiktok', 'instagram', 'youtube'], 'vertical', day(-10), '13:30', { reach: 21800, visits: 96, leads: 5 }),
  piece('p-p3', 'Qué hacer después de un no', 'pensar', 'publicada', 0, ['linkedin', 'facebook', 'x'], 'horizontal', day(-17), '09:00', { reach: 4310, visits: 87, leads: 9 }),
]
export const IDEAS = (): Idea[] => [
  { id: 'i-1', title: 'El silencio después de decir el precio', hook: 'Has dicho el precio. Ahora, cállate.', why: 'Los vídeos de negociación con silencios se están guardando más que hace un mes.', signal: 'sube', nets: ['instagram', 'tiktok', 'youtube'], format: 'vertical', interest: 'vender', lines: [['Has dicho el precio. Ahora, cállate.', 'Di el precio y calla', 'A cámara, plano corto.', 'calma'], ['Nos da miedo el silencio y lo llenamos con un descuento que nadie ha pedido.', 'El descuento que nadie pidió', 'Uno vende, otro escucha.', 'manos'], ['Cuenta hasta cinco. Quien habla primero suele dar la pista.', 'Cuenta hasta cinco', 'A cámara.', 'charla'], ['—Son dos mil al mes. (Silencio.) —Vale. ¿Y cuándo empezaríamos?', '¿Cuándo empezaríamos?', 'A dos voces, con el silencio real.', 'manos']] },
  { id: 'i-2', title: 'Una IA que prepara la llamada por ti', hook: 'Antes de llamar, que la IA te haga los deberes.', why: 'Es una conversación nueva en LinkedIn entre directores comerciales.', signal: 'nuevo', nets: ['linkedin', 'youtube'], format: 'horizontal', interest: 'tiempo', lines: [['Antes de llamar, que la IA te haga los deberes.', 'Que la IA prepare la llamada', 'Portátil con el CRM.', 'crm'], ['Buscas la empresa, abres el último correo y repasas notas. Media mañana.', 'Media mañana', 'Mesa con papeles.', 'ruta'], ['La IA junta lo que ya tienes. Tú decides qué preguntar.', 'Tú decides qué preguntar', 'A cámara.', 'charla'], ['Tres líneas antes de cada llamada: quién es, qué pidió y qué quedó pendiente.', 'Quién · qué pidió · qué falta', 'Ficha con datos inventados.', 'crm']] },
  { id: 'i-3', title: 'La peor reunión de los lunes', hook: 'Tu reunión de los lunes no necesita más datos.', why: 'El tema vuelve cada principio de mes y funciona bien en carrusel.', signal: 'constante', nets: ['linkedin', 'facebook'], format: 'carrusel', interest: 'equipo', lines: [['Tu reunión de los lunes no necesita más datos.', 'La reunión del lunes', 'Equipo en la sala.', 'taller'], ['Cada uno lee sus números y nadie sale sabiendo qué cambiar.', '¿Qué cambiamos?', 'Equipo escuchando.', 'taller'], ['Una venta perdida, una idea y una práctica. Quince minutos.', '1 venta · 1 idea · 1 práctica', 'Hoja de ruta.', 'ruta'], ['Uno hace de cliente y otro vuelve a intentarlo. Delante de todos y sin juicio.', 'Vuelve a intentarlo', 'A dos voces.', 'manos']] },
  { id: 'i-4', title: 'Volver a llamar sin molestar', hook: '«Solo llamaba por si lo habías visto.» Borra esa frase.', why: 'Las frases que hay que dejar de decir reciben muchas respuestas en X y LinkedIn.', signal: 'sube', nets: ['linkedin', 'x', 'instagram'], format: 'vertical', interest: 'vender', lines: [['«Solo llamaba por si lo habías visto.» Borra esa frase.', 'Borra esta frase', 'A cámara.', 'nudo'], ['Le estás pidiendo que haga memoria. No le das nada.', 'No le das nada', 'Teléfono en la mano.', 'taller'], ['Vuelve siempre con algo: un dato, una respuesta o una fecha.', 'Un dato, una respuesta o una fecha', 'A cámara.', 'charla'], ['—Me preguntaste por el plazo. Ya lo tengo. ¿Te lo cuento?', '«Ya lo tengo. ¿Te lo cuento?»', 'Llamada a dos voces.', 'manos']] },
]

/** Qué servicio le interesa a cada uno, según lo que marcó al pedir el ebook. */
export const SERVICIO_DE: Record<Interest, Servicio> = { vender: 'curso', tiempo: 'crm', equipo: 'taller' }
const lead = (i: number, name: string, net: NetId, pieceId: string | null, interest: Interest, consent: boolean, days: number, status: Lead['status']): Lead => ({
  id: `l-${i}`, name, email: `${name.split(' ')[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}@ejemplo.es`, phone: `600 000 0${10 + i}`, net, pieceId, interest, consent, at: ago(days), status, product: SERVICIO_DE[interest],
})
export const LEADS = (): Lead[] => [
  { ...lead(1, 'Nuria Salas', 'linkedin', null, 'equipo', true, 1, 'nuevo'), form: 'taller', formName: 'Taller', answers: ['6 a 15', 'Objeciones', 'Este trimestre'], paid: true },
  { ...lead(2, 'Óscar Medina', 'linkedin', 'p-p1', 'tiempo', true, 2, 'nuevo'), form: 'crm', formName: 'CRM', answers: ['Pasar correos a una hoja', '6 a 20'] },
  lead(3, 'Iris Campos', 'instagram', 'p-p1', 'vender', false, 2, 'nuevo'),
  lead(9, 'Eva Montero', 'instagram', 'p-p1', 'vender', true, 3, 'nuevo'),
  lead(4, 'Hugo Ferrer', 'tiktok', 'p-p2', 'vender', true, 5, 'seguimiento'),
  { ...lead(5, 'Lidia Roca', 'linkedin', 'p-p1', 'equipo', true, 6, 'hablando'), form: 'taller', formName: 'Taller', answers: ['1 a 5', 'Llamadas', 'Este mes'] },
  lead(6, 'Tomás Vidal', 'youtube', 'p-p2', 'tiempo', true, 9, 'seguimiento'),
  { ...lead(10, 'Raúl Nieto', 'linkedin', 'p-p2', 'vender', true, 11, 'hablando'), stage: 'propuesta' },
  lead(7, 'Sara Pons', 'facebook', 'p-p3', 'vender', false, 13, 'nuevo'),
  { ...lead(11, 'Carmen Osorio', 'youtube', null, 'vender', true, 14, 'hablando'), stage: 'negociacion', form: 'curso', formName: 'Curso', answers: ['1 a 3 años'], paid: true },
  { ...lead(8, 'Bruno Lago', 'linkedin', 'p-p3', 'equipo', true, 16, 'clientes'), product: 'charla', form: 'charla', formName: 'Charla', answers: ['Hasta 50', 'Ribera Alta'] },
  lead(12, 'Diego Luna', 'linkedin', 'p-p3', 'vender', true, 17, 'clientes'),
]

// --- Cifras ----------------------------------------------------------------------------------------------------------
export interface Totals { reach: number; visits: number; leads: number; consent: number }
/** Media de 30 días de cada red. */
const BASE: Record<NetId, Totals> = {
  linkedin: { reach: 18400, visits: 412, leads: 31, consent: 0.71 },
  instagram: { reach: 26900, visits: 298, leads: 19, consent: 0.63 },
  youtube: { reach: 9800, visits: 176, leads: 11, consent: 0.64 },
  tiktok: { reach: 41200, visits: 143, leads: 6, consent: 0.5 },
  facebook: { reach: 5200, visits: 61, leads: 4, consent: 0.75 },
  x: { reach: 3900, visits: 38, leads: 2, consent: 0.5 },
}
const DAYS = 180
export interface DayRow { day: Day; nets: Record<NetId, Totals> }
/** 180 días por red, con subida suave y fines de semana más flojos. Siempre las mismas cifras. */
export const SERIES: DayRow[] = (() => {
  const dates = Array.from({ length: DAYS }, (_, i) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() - (DAYS - 1 - i)))
  const rows: DayRow[] = dates.map((d) => ({ day: toDay(d), nets: {} as Record<NetId, Totals> }))
  NETS.forEach(({ id }, k) => {
    const b = BASE[id]
    const acc = { reach: 0, visits: 0, leads: 0 }
    dates.forEach((d, i) => {
      const wave = 1 + 0.3 * Math.sin(i * (0.9 + k * 0.13) + k) + 0.18 * Math.sin(i * 2.3 + k * 2)
      const w = ((0.55 + (0.5 * i) / DAYS) * wave * (d.getDay() % 6 === 0 ? 0.55 : 1.15)) / 30
      const next = { reach: acc.reach + b.reach * w, visits: acc.visits + b.visits * w, leads: acc.leads + b.leads * w }
      const step = (key: keyof typeof acc) => Math.floor(next[key]) - Math.floor(acc[key])
      rows[i].nets[id] = { reach: step('reach'), visits: step('visits'), leads: step('leads'), consent: Math.floor(Math.floor(next.leads) * b.consent) - Math.floor(Math.floor(acc.leads) * b.consent) }
      Object.assign(acc, next)
    })
  })
  return rows
})()
export const add = (a: Totals, b: Totals): Totals => ({ reach: a.reach + b.reach, visits: a.visits + b.visits, leads: a.leads + b.leads, consent: a.consent + b.consent })
export const ZERO: Totals = { reach: 0, visits: 0, leads: 0, consent: 0 }
export const sumRows = (rows: DayRow[], net: NetId | 'todas'): Totals => rows.reduce((t, r) => (net === 'todas' ? NETS.reduce((x, y) => add(x, r.nets[y.id]), t) : add(t, r.nets[net])), ZERO)
