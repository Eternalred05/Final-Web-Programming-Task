import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'
import { agrupar } from '../../utils/format'

// Reporte 2: listado de medicos
export default function MedicosReportePage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const { datos, cargando, error, generar } = useReporte('medicos')

  return (
    <ReportePanel
      titulo="Listado de Médicos"
      subtitulo="Médicos por hospital, departamento o unidad"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay médicos para los filtros seleccionados"
    >
      {agrupar(datos ?? [], (r) => r.codunidad).map((g) => (
        <div key={g.clave} className="report-group">
          <CabeceraUnidad {...g.cabecera} />
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre y apellidos</th>
                  <th>Especialidad</th>
                  <th>Nº de licencia</th>
                  <th>Teléfono (datos de contacto)</th>
                  <th>Años de experiencia</th>
                </tr>
              </thead>
              <tbody>
                {g.filas.map((m) => (
                  <tr key={m.codmedico}>
                    <td>{m.nombremed}</td>
                    <td>{m.especialidad}</td>
                    <td>{m.numlicencia}</td>
                    <td>{m.telefono ?? '-'}</td>
                    <td>{m.experiencia}</td>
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
