const MAX_INTENTOS = 5
const VENTANA_MS = 15 * 60 * 1000

interface Registro {
  fallos: number
  reinicio: number
}

const registros = new Map<string, Registro>()

function limpiarVencidos(ahora: number): void {
  for (const [clave, reg] of registros) {
    if (reg.reinicio <= ahora) registros.delete(clave)
  }
}

/** Segundos que faltan para poder reintentar (0 si no esta bloqueado). */
export function segundosBloqueado(clave: string): number {
  const ahora = Date.now()
  limpiarVencidos(ahora)
  const reg = registros.get(clave)
  if (!reg || reg.fallos < MAX_INTENTOS) return 0
  return Math.ceil((reg.reinicio - ahora) / 1000)
}

export function registrarFallo(clave: string): void {
  const ahora = Date.now()
  const reg = registros.get(clave)
  if (!reg || reg.reinicio <= ahora) {
    registros.set(clave, { fallos: 1, reinicio: ahora + VENTANA_MS })
  } else {
    reg.fallos++
  }
}

export function limpiarFallos(clave: string): void {
  registros.delete(clave)
}
