import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'
import { useReporte } from '../../hooks/useReporte'
import api from '../../services/api'
import { agrupar, formatearFecha, mensajeError } from '../../utils/format'

// Reporte 5: informe durante las consultas (datos de los informes generados)
export default function InformeConsultasPage() {
  const { isAdmin } = useAuth()
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const [errorAccion, setErrorAccion] = useState('')
  const { datos, cargando, error, generar } = useReporte('informe-consultas')

  const eliminar = async (informe) => {
    if (!window.confirm(`¿Eliminar el informe ${informe.numinforme} de la unidad ${informe.unidad}?`)) return
    setErrorAccion('')
    try {
      await api.delete(`/informes/${informe.codunidad}/${informe.numinforme}`)
      await generar(filtro)
    } catch (err) {
      setErrorAccion(mensajeError(err, 'No se pudo eliminar el informe'))
    }
  }

  return (
    <ReportePanel
      titulo="Informe durante las Consultas"
      subtitulo="Informes generados por unidad y turno"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} conTurno />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay informes generados para los filtros seleccionados"
    >
      {errorAccion ? <div className="auth-error">{errorAccion}</div> : null}
      {agrupar(datos ?? [], (r) => `${r.codunidad}-${r.numturno}`).map((g) => (
        <div key={g.clave} className="report-group">
          <CabeceraUnidad {...g.cabecera} turno={g.cabecera.numturno} />
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nº informe</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Pacientes al inicio</th>
                  <th>Admitidos</th>
                  <th>Altas</th>
                  <th>En el registro</th>
                  <th>Atendidos desde el anterior</th>
                  <th>Atendidos durante el día</th>
                  {isAdmin ? <th>Acciones</th> : null}
                </tr>
              </thead>
              <tbody>
                {g.filas.map((i) => (
                  <tr key={i.numinforme}>
                    <td>{i.numinforme}</td>
                    <td>{formatearFecha(i.fecha)}</td>
                    <td>{i.horainforme}</td>
                    <td>{i.pacientesinicio}</td>
                    <td>{i.pacientesadmit}</td>
                    <td>{i.pacientesalta}</td>
                    <td>{i.pacientesregist}</td>
                    <td>{i.atendidosdesdeanterior}</td>
                    <td>{i.atendidosdia}</td>
                    {isAdmin ? (
                      <td><RowActions onDelete={() => eliminar(i)} /></td>
                    ) : null}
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
