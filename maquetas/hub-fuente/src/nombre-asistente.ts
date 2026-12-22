/**
 * NOMBRE DEL ASISTENTE DE IA. Es el único sitio donde se cambia: escribe otro nombre entre las comillas y vuelve a construir.
 * Con 'Asistente', las frases dicen «El asistente propone», «Borrador del asistente»…
 * Con un nombre propio ('Vela', por ejemplo), dicen «Vela propone», «Borrador de Vela»…
 */
export const NOMBRE_ASISTENTE = 'Asistente'

const comun = NOMBRE_ASISTENTE.toLowerCase() === 'asistente'
/** Las formas que usan las pantallas. No hace falta tocarlas. */
export const IA = {
  nombre: NOMBRE_ASISTENTE,
  inicial: NOMBRE_ASISTENTE.charAt(0).toUpperCase(),
  El: comun ? 'El asistente' : NOMBRE_ASISTENTE,
  el: comun ? 'el asistente' : NOMBRE_ASISTENTE,
  al: comun ? 'al asistente' : `a ${NOMBRE_ASISTENTE}`,
  del: comun ? 'del asistente' : `de ${NOMBRE_ASISTENTE}`,
}
