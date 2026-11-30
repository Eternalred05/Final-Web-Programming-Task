import { useEffect, useRef } from 'react'

/**
 * Estructura comun de las pantallas de reporte: titulo, filtros y resultados.
 * No hay boton "Generar": el reporte se genera al abrir la pantalla y se vuelve a
 * generar solo cada vez que se cambia un filtro.
 */
export default function ReportePanel({
  titulo,
  subtitulo,
  filtros = null,
  filtro = {},
  onGenerar,
  cargando,
  error,
  datos,
  vacio = 'No hay datos para mostrar',
  children,
}) {
  const generarRef = useRef(onGenerar)
  const clave = JSON.stringify(filtro)

  useEffect(() => {
    generarRef.current = onGenerar
  })

  useEffect(() => {
    generarRef.current()
  }, [clave])

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{titulo}</h1>
          <p className="panel-subtitle">{subtitulo}</p>
        </div>
      </header>
      <div className="panel-body">
        {filtros}
        {error ? <div className="auth-error">{error}</div> : null}
        {cargando && !datos ? <p className="status-text">Cargando...</p> : null}
        {datos && datos.length === 0 ? <p className="status-text">{vacio}</p> : null}
        {datos && datos.length > 0 ? children : null}
      </div>
    </section>
  )
}

// Cabecera "hospital / departamento / unidad (/ turno)" de cada bloque del reporte
export function CabeceraUnidad({ hospital, departamento, unidad, turno, extra }) {
  return (
    <div className="report-head">
      <div><span className="report-head-label">Hospital</span> {hospital}</div>
      <div><span className="report-head-label">Departamento</span> {departamento}</div>
      <div><span className="report-head-label">Unidad</span> {unidad}</div>
      {turno != null ? <div><span className="report-head-label">Turno</span> {turno}</div> : null}
      {extra}
    </div>
  )
}
