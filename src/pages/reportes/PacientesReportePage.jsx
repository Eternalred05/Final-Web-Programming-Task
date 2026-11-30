import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'
import { agrupar, formatearFecha } from '../../utils/format'

// Reporte 1: listado de pacientes (alfabetico dentro de cada unidad)
export default function PacientesReportePage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const { datos, cargando, error, generar } = useReporte('pacientes')

  return (
    <ReportePanel
      titulo="Listado de Pacientes"
      subtitulo="Por hospital, departamento o unidad, en orden alfabético"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay pacientes para los filtros seleccionados"
    >
      {agrupar(datos ?? [], (r) => r.codunidad).map((g) => (
        <div key={g.clave} className="report-group">
          <CabeceraUnidad {...g.cabecera} />
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nº Hist. Clínica</th>
                  <th>Nombre y apellidos</th>
                  <th>Fecha de nacimiento</th>
                  <th>Dirección particular</th>
                </tr>
              </thead>
              <tbody>
                {g.filas.map((p) => (
                  <tr key={p.numhistclinica}>
                    <td>{p.numhistclinica}</td>
                    <td>{p.nombrepac}</td>
                    <td>{formatearFecha(p.nacimiento)}</td>
                    <td>{p.direccion}</td>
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
