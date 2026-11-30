export function formatearFecha(fecha) {
  if (!fecha) return '-'
  const [y, m, d] = String(fecha).split('T')[0].split('-')
  return `${d}/${m}/${y}`
}
export function mensajeError(err, porDefecto) {
  return err?.response?.data?.error || porDefecto
}
export function agrupar(filas, claveDe) {
  const grupos = []
  const indice = new Map()
  for (const fila of filas) {
    const clave = claveDe(fila)
    if (!indice.has(clave)) {
      const grupo = { clave, filas: [], cabecera: fila }
      indice.set(clave, grupo)
      grupos.push(grupo)
    }
    indice.get(clave).filas.push(fila)
  }
  return grupos
}
