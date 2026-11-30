import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'
import { agrupar } from '../../utils/format'

// Reporte 6: pacientes que no fueron atendidos
export default function NoAtendidosPage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const [turnoMostrado, setTurnoMostrado] = useState('')
  const { datos, cargando, error, generar } = useReporte('no-atendidos')

  const onGenerar = () => {
    setTurnoMostrado(filtro.turno)
    return generar({ hospital: filtro.hospital, dpt: filtro.dpt, unidad: filtro.unidad })
  }

  return (
    <ReportePanel
      titulo="Pacientes que no fueron Atendidos"
      subtitulo="Con la causa por la que no se atendieron"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} conTurno />}
      onGenerar={onGenerar}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay unidades para los filtros seleccionados"
    >
      {agrupar(datos ?? [], (r) => r.codunidad).map((g) => {
        const pacientes = g.filas.filter((p) => p.numhistclinica != null)
        return (
          <div key={g.clave} className="report-group">
            <CabeceraUnidad
              {...g.cabecera}
              turno={turnoMostrado || 'N/A'}
              extra={<div><span className="report-head-label">Total de pacientes que no fueron atendidos</span> {pacientes.length}</div>}
            />
            {pacientes.length === 0 ? (
              <p className="status-text">Todos los pacientes de esta unidad fueron atendidos.</p>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Nº Hist. Clínica</th>
                      <th>Nombre y apellidos</th>
                      <th>Dirección particular</th>
                      <th>Causa</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pacientes.map((p) => (
                      <tr key={p.numhistclinica}>
                        <td>{p.numhistclinica}</td>
                        <td>{p.nombrepac}</td>
                        <td>{p.direccion}</td>
                        <td>{p.causa ?? 'Sin causa registrada'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )
      })}
    </ReportePanel>
  )
}
