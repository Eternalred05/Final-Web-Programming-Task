import ReportePanel from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'

// Reporte 4: hospitales con mas de 100 pacientes (maximo 5)
export default function HospitalesTopPage() {
  const { datos, cargando, error, generar } = useReporte('hospitales-top')

  return (
    <ReportePanel
      titulo="Hospitales con más de 100 Pacientes"
      subtitulo="Los 5 hospitales con más pacientes"
      onGenerar={() => generar()}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="Ningún hospital tiene más de 100 pacientes"
    >
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Hospital</th>
              <th>Cantidad de pacientes</th>
            </tr>
          </thead>
          <tbody>
            {(datos ?? []).map((h, i) => (
              <tr key={h.codhospital}>
                <td>{i + 1}</td>
                <td>{h.nombrehosp}</td>
                <td>{h.pacientes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ReportePanel>
  )
}
