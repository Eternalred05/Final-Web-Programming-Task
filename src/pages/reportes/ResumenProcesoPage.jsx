import { useState } from 'react'
import FiltroUbicacion, { FILTRO_VACIO } from '../../components/reportes/FiltroUbicacion'
import ReportePanel, { CabeceraUnidad } from '../../components/reportes/ReportePanel'
import { useReporte } from '../../hooks/useReporte'

function Dato({ etiqueta, valor }) {
  return (
    <div className="stat">
      <span className="stat-value">{valor}</span>
      <span className="stat-label">{etiqueta}</span>
    </div>
  )
}

// Reporte 7: resumen del proceso
export default function ResumenProcesoPage() {
  const [filtro, setFiltro] = useState(FILTRO_VACIO)
  const { datos, cargando, error, generar } = useReporte('resumen-proceso')

  return (
    <ReportePanel
      titulo="Resumen del Proceso"
      subtitulo="Resumen por turno, con las causas de no atención"
      filtro={filtro}
      filtros={<FiltroUbicacion value={filtro} onChange={setFiltro} conTurno />}
      onGenerar={() => generar(filtro)}
      cargando={cargando}
      error={error}
      datos={datos}
      vacio="No hay turnos para los filtros seleccionados"
    >
      {(datos ?? []).map((r) => (
        <div key={`${r.codunidad}-${r.numturno}`} className="report-group">
          <CabeceraUnidad
            {...r}
            turno={r.numturno}
            extra={<div><span className="report-head-label">Hora del informe</span> {r.horainforme}</div>}
          />
          <div className="stat-grid">
            <Dato etiqueta="Pacientes al inicio" valor={r.inicio} />
            <Dato etiqueta="Atendidos" valor={r.atendidos} />
            <Dato etiqueta="En total (a atender)" valor={r.total} />
            <Dato etiqueta="% atendidos" valor={`${r.porcentaje}%`} />
            <Dato etiqueta="No atendidos (total)" valor={r.noatendidos} />
            <Dato etiqueta="Dados de alta" valor={r.altas} />
            <Dato etiqueta="No atendidos: en el extranjero" valor={r.extranjero} />
            <Dato etiqueta="No atendidos: fuera de la provincia" valor={r.fueraprovincia} />
            <Dato etiqueta="No atendidos: hospitalizados en otra unidad" valor={r.hospitalizados} />
            <Dato etiqueta="No atendidos: otras causas" valor={r.otrascausas} />
            <Dato etiqueta="No atendidos: causa desconocida" valor={r.desconocida} />
          </div>
        </div>
      ))}
    </ReportePanel>
  )
}
