/** Forma de una etapa: flecha con las esquinas y la punta redondeadas. Para clip-path, con el ancho medido en píxeles. */
export function flecha(w: number, h: number, first: boolean, last: boolean, tip = 13): string {
  type P = [x: number, y: number, r: number]
  const pts: P[] = [
    [0, 0, first ? 12 : 9],
    ...((last ? [[w, 0, 12], [w, h, 12]] : [[w - tip, 0, 9], [w, h / 2, 7], [w - tip, h, 9]]) as P[]),
    [0, h, first ? 12 : 9],
    ...((first ? [] : [[tip, h / 2, 7]]) as P[]),
  ]
  const n = (v: number) => Math.round(v * 10) / 10
  const d = pts.map(([x, y, r], i) => {
    /** Punto a r píxeles de la esquina, hacia la vecina. */
    const to = ([a, b]: P) => { const l = Math.hypot(a - x, b - y); return `${n(x + ((a - x) * r) / l)} ${n(y + ((b - y) * r) / l)}` }
    return `${i ? 'L' : 'M'}${to(pts.at(i - 1)!)}Q${n(x)} ${n(y)} ${to(pts[(i + 1) % pts.length])}`
  })
  return `path("${d.join('')}Z")`
}
