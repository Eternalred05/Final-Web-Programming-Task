import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'
import { agrupar } from '../../utils/format'

// Reporte 8: unidades que deben revisar turnos (algun turno por debajo del 80 %)
export default function RevisarTurnosPage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const { datos, cargando, error, generar } = useReporte('revisar-turnos')

  return (
    <ReportePanel
      titulo="Unidades que deben Revisar Turnos"
      subtitulo="Unidades con algún turno que atendió menos del 80 % de sus pacientes"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="Ninguna unidad debe revisar turnos"
    >
      {agrupar(datos ?? [], (r) => r.codunidad).map((g) => (
        <div key={g.clave} className="report-group">
          <CabeceraUnidad
            {...g.cabecera}
            extra={<div><span className="report-head-label">Total de pacientes</span> {g.cabecera.totalpacientes}</div>}
          />
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Médico</th>
                  <th>Pacientes atendidos</th>
                  <th>% del total de la unidad</th>
                </tr>
              </thead>
              <tbody>
                {g.filas.map((m) => (
                  <tr key={m.codmedico}>
                    <td>{m.medico}</td>
                    <td>{m.atendidosmedico}</td>
                    <td>{m.porcentaje}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </ReportePanel>
  )
}
