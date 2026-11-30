import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'
import { agrupar } from '../../utils/format'

// Reporte 9: resumen de consultas exitosas (unidades que NO tienen que revisar turnos)
export default function ConsultasExitosasPage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const { datos, cargando, error, generar } = useReporte('consultas-exitosas')

  return (
    <ReportePanel
      titulo="Resumen de Consultas Exitosas"
      subtitulo="Unidades en las que todos los turnos atendieron al menos el 80 % de sus pacientes"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay unidades con consultas exitosas para los filtros seleccionados"
    >
      {agrupar(datos ?? [], (r) => `${r.codunidad}-${r.numturno}`).map((g) => (
        <div key={g.clave} className="report-group">
          <CabeceraUnidad {...g.cabecera} turno={g.cabecera.numturno} />
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre y apellidos</th>
                  <th>Total de pacientes atendidos</th>
                  <th>Pacientes atendidos por turno</th>
                </tr>
              </thead>
              <tbody>
                {g.filas.map((m) => (
                  <tr key={m.medico}>
                    <td>{m.medico}</td>
                    <td>{m.totalmedico}</td>
                    <td>{m.atendidosturno}</td>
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
