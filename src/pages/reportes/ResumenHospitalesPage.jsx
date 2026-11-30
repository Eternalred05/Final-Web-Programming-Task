import ReportePanel from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'

// Reporte 3: resumen por hospitales
export default function ResumenHospitalesPage() {
  const { datos, cargando, error, generar } = useReporte('resumen-hospitales')

  return (
    <ReportePanel
      titulo="Resumen por Hospitales"
      subtitulo="Departamentos, unidades, médicos y pacientes de cada hospital"
      onGenerar={() => generar()}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay hospitales registrados"
    >
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Hospital</th>
              <th>Departamentos</th>
              <th>Unidades</th>
              <th>Médicos</th>
              <th>Pacientes</th>
            </tr>
          </thead>
          <tbody>
            {(datos ?? []).map((h) => (
              <tr key={h.codhospital}>
                <td>{h.nombrehosp}</td>
                <td>{h.departamentos}</td>
                <td>{h.unidades}</td>
                <td>{h.medicos}</td>
                <td>{h.pacientes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReportePanel>
  )
}
