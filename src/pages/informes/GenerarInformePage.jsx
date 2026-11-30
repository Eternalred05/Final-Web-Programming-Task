import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCatalogos } from '../../hooks/useCatalogos'
import api from '../../services/api'
import { mensajeError } from '../../utils/format'
import { LIMITES, primerError, soloDigitos, validarEntero } from '../../utils/validaciones'

// Equivalente a GenInforme.java: se elige unidad y turno, se calculan los datos y,
// tras indicar altas y admitidos, se genera el informe.
// (Altas y admitidos se introducen a mano, igual que en la app Java.)
export default function GenerarInformePage() {
  const { unidades = [], turnos = [], cargando, error: errorCarga } = useCatalogos(['unidades', 'turnos'])
  const [codunidad, setCodunidad] = useState('')
  const [numturno, setNumturno] = useState('')
  const [datos, setDatos] = useState(null)
  const [altas, setAltas] = useState(0)
  const [admitidos, setAdmitidos] = useState(0)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const turnosDeUnidad = useMemo(
    () => turnos.filter((t) => t.codunidad === Number(codunidad)),
    [turnos, codunidad],
  )

  const limpiarCalculados = () => {
    setDatos(null)
    setAltas(0)
    setAdmitidos(0)
  }

  const handleUnidad = (event) => {
    setCodunidad(event.target.value)
    setNumturno('')
    setError('')
    setMensaje('')
    limpiarCalculados()
  }

  const handleTurno = (event) => {
    setNumturno(event.target.value)
    setError('')
    setMensaje('')
    limpiarCalculados()
  }

  const handleCalcular = async () => {
    setError('')
    setMensaje('')
    if (!codunidad || !numturno) {
      setError('Seleccione la unidad y el turno correspondiente al informe deseado.')
      return
    }
    setProcesando(true)
    try {
      const { data } = await api.get('/informes/calcular', { params: { codunidad, numturno } })
      setDatos(data)
    } catch (err) {
      limpiarCalculados()
      setError(mensajeError(err, 'No se pudieron calcular los datos'))
    } finally {
      setProcesando(false)
    }
  }

  const handleGenerar = async (event) => {
    event.preventDefault()
    setError('')
    setMensaje('')
    if (!codunidad || !numturno) {
      setError('Seleccione unidad y turno.')
      return
    }
    if (!datos) {
      setError('Primero debe calcular los datos.')
      return
    }
    const invalido = primerError(
      validarEntero(altas, 'Los pacientes dados de alta', LIMITES.conteoInforme),
      validarEntero(admitidos, 'Los pacientes admitidos', LIMITES.conteoInforme),
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setProcesando(true)
    try {
      const { data } = await api.post('/informes/generar', {
        codunidad: Number(codunidad),
        numturno: Number(numturno),
        altas: Number(altas),
        admitidos: Number(admitidos),
      })
      setMensaje(`Informe #${data.informe.numinforme} generado correctamente.`)
      limpiarCalculados()
    } catch (err) {
      setError(mensajeError(err, 'No se pudo generar el informe'))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Generar Informe</h1>
          <p className="panel-subtitle">Informe del estado de las consultas de una unidad y turno</p>
        </div>
        <div className="panel-actions">
          <Link className="btn btn-ghost" to="/reportes/informes">Ver informes generados</Link>
        </div>
      </header>

      <form className="panel-body" onSubmit={handleGenerar} noValidate>
        {errorCarga ? <div className="auth-error">{errorCarga}</div> : null}

        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="unidad">Unidad</label>
            <select className="form-input" id="unidad" value={codunidad} onChange={handleUnidad} disabled={cargando}>
              <option value="">Seleccione una unidad</option>
              {unidades.map((u) => (
                <option key={u.codunidad} value={u.codunidad}>{u.nombreunidad}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="turno">Turno</label>
            <select
              className="form-input"
              id="turno"
              value={numturno}
              onChange={handleTurno}
              disabled={!codunidad || turnosDeUnidad.length === 0}
            >
              <option value="">
                {codunidad && turnosDeUnidad.length === 0 ? 'La unidad no tiene turnos' : 'Seleccione un turno'}
              </option>
              {turnosDeUnidad.map((t) => (
                <option key={t.numturno} value={t.numturno}>
                  Turno #{t.numturno} — Atendidos {t.pacientesatend}/{t.cantpacientes}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
          <button className="btn btn-ghost" type="button" onClick={handleCalcular} disabled={procesando || !codunidad || !numturno}>
            Calcular datos
          </button>
        </div>

        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="pacInicio">Pacientes al inicio</label>
            <input className="form-input" id="pacInicio" readOnly value={datos?.pacientesInicio ?? ''} />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="atendTurno">Atendidos en el turno</label>
            <input className="form-input" id="atendTurno" readOnly value={datos?.atendidosTurno ?? ''} />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="registro">Pacientes en el registro</label>
            <input className="form-input" id="registro" readOnly value={datos?.totalRegistro ?? ''} />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="atendBefore">Atendidos desde el último informe</label>
            <input className="form-input" id="atendBefore" readOnly value={datos?.atendidosDesdeUltimo ?? ''} />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="altas">Pacientes dados de alta</label>
            <input
              className="form-input"
              id="altas"
              inputMode="numeric"
              maxLength={String(LIMITES.conteoInforme.max).length}
              value={altas}
              onChange={(e) => setAltas(soloDigitos(e.target.value))}
              disabled={!datos}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="admitidos">Pacientes admitidos</label>
            <input
              className="form-input"
              id="admitidos"
              inputMode="numeric"
              maxLength={String(LIMITES.conteoInforme.max).length}
              value={admitidos}
              onChange={(e) => setAdmitidos(soloDigitos(e.target.value))}
              disabled={!datos}
            />
          </div>
        </div>

        {datos ? (
          <p className="status-text">
            Se generará el informe <strong>#{datos.proximoNumInforme}</strong> de la unidad con la fecha y hora actuales.
          </p>
        ) : null}

        {mensaje ? <div className="auth-success">{mensaje}</div> : null}
        {error ? <div className="auth-error">{error}</div> : null}

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={procesando || !datos}>
            {procesando ? 'Procesando...' : 'Generar Informe'}
          </button>
        </div>
      </form>
    </section>
  )
}
