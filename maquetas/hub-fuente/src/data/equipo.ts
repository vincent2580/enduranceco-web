/** Horarios, vacaciones, vacantes y antigüedad. Todo inventado. */
import { day, LAST_WORKDAY, TODAY, toDay } from './build'
import { masDias } from './facturacion'
import type { Absence, Dataset, Day, Shift, SkinId } from './types'

const HOY = toDay(TODAY)
/** Próximo domingo, sin contar hoy: quien vuelve el lunes está fuera hasta ese día. */
const domingo: Day = masDias(HOY, 7 - TODAY.getDay())
const jornada = (...t: string[]): Shift => t.map((x) => x.split('-') as [string, string])
const PARTIDO = jornada('09:00-14:00', '15:00-18:00'), INTENSIVO = jornada('08:00-15:00'), TARDE = jornada('10:00-14:00', '15:00-19:00'), MEDIA = jornada('09:00-14:00'), VIERNES = jornada('09:00-15:00')
const semana = (d: Shift, viernes: Shift = VIERNES): Shift[] => [d, d, d, d, viernes]

type Rrhh = Pick<Dataset, 'absences' | 'shifts' | 'hr'>
const fuera = (id: string, personId: string, kind: Absence['kind'], from: Day, to: Day): Absence => ({ id, personId, kind, from, to })

export const RRHH: Record<SkinId, Rrhh> = {
  endurance: {
    shifts: { vincent: semana(PARTIDO), alejandro: semana(TARDE, PARTIDO), marina: semana(INTENSIVO, INTENSIVO), ruben: semana(PARTIDO), elisa: semana(PARTIDO), hugo: semana(MEDIA, null) },
    absences: [
      fuera('a-1', 'hugo', 'vacaciones', toDay(LAST_WORKDAY), domingo),
      fuera('a-2', 'marina', 'vacaciones', masDias(domingo, 8), masDias(domingo, 12)),
      fuera('a-3', 'ruben', 'permiso', masDias(domingo, 4), masDias(domingo, 4)),
      fuera('a-4', 'elisa', 'vacaciones', masDias(domingo, 22), masDias(domingo, 28)),
      fuera('a-5', 'vincent', 'vacaciones', day(-74), day(-68)),
      fuera('a-6', 'marina', 'baja', day(-41), day(-38)),
    ],
    hr: {
      since: { vincent: day(-1460), alejandro: day(-1460), marina: day(-870), ruben: day(-610), elisa: day(-990), hugo: day(-260) },
      vacationDays: 23,
      openings: [{ id: 'v-1', title: 'Formador o formadora de ventas', about: 'Para dar talleres y charlas en la zona centro.', since: day(-24) }],
      candidates: [
        { id: 'c-1', openingId: 'v-1', name: 'Paula Serrano', step: 'Prueba', date: day(-18), note: 'Ha dado formación en una aseguradora.' },
        { id: 'c-2', openingId: 'v-1', name: 'Javier Cuenca', step: 'Entrevista', date: day(-13), note: 'Diez años vendiendo en tienda.' },
        { id: 'c-3', openingId: 'v-1', name: 'Mónica Abad', step: 'Entrevista', date: day(-9), note: 'Jefa de ventas en una inmobiliaria.' },
        { id: 'c-4', openingId: 'v-1', name: 'Daniel Rey', step: 'Recibida', date: day(-4), note: 'Sin leer.' },
        { id: 'c-5', openingId: 'v-1', name: 'Sandra Milán', step: 'Recibida', date: day(-2), note: 'Sin leer.' },
      ],
      left: [{ role: 'Consultor de ventas', date: day(-150) }],
    },
  },
  generico: {
    shifts: { laura: semana(PARTIDO), andres: semana(PARTIDO), carla: semana(TARDE, PARTIDO), mateo: semana(INTENSIVO, INTENSIVO), julia: semana(jornada('08:30-15:30')), iker: semana(PARTIDO) },
    absences: [
      fuera('a-1', 'julia', 'permiso', HOY, HOY),
      fuera('a-2', 'carla', 'vacaciones', masDias(domingo, 8), masDias(domingo, 14)),
      fuera('a-3', 'mateo', 'vacaciones', masDias(domingo, 22), masDias(domingo, 26)),
      fuera('a-4', 'iker', 'baja', day(-33), day(-31)),
    ],
    hr: {
      since: { laura: day(-2200), andres: day(-1300), carla: day(-900), mateo: day(-420), julia: day(-1500), iker: day(-300) },
      vacationDays: 23,
      openings: [{ id: 'v-1', title: 'Consultor o consultora júnior', about: 'Para apoyar en entrevistas y datos.', since: day(-30) }],
      candidates: [
        { id: 'c-1', openingId: 'v-1', name: 'Rocío Tena', step: 'Entrevista', date: day(-15), note: 'Prácticas en una consultora.' },
        { id: 'c-2', openingId: 'v-1', name: 'Álex Mora', step: 'Recibida', date: day(-6), note: 'Sin leer.' },
        { id: 'c-3', openingId: 'v-1', name: 'Irene Sanz', step: 'Recibida', date: day(-3), note: 'Sin leer.' },
      ],
      left: [{ role: 'Analista', date: day(-200) }],
    },
  },
}
