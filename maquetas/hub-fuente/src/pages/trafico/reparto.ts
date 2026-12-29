/** Reparto fijo entre las dos personas que llevan la captación. */
export const ownerIndex = (id: string): 0 | 1 => (([...id].reduce((n, c) => n + c.charCodeAt(0), 0) % 2) as 0 | 1)
