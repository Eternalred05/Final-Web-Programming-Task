import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'

export default function TurnosPage() {
  const [turnos, setTurnos] = useState([])
  const [unidades, setUnidades] = useState([])
  const [doctores, setDoctores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const { isAdmin } = useAuth()

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [turnosRes, unidadesRes, doctoresRes] = await Promise.all([
        api.get('/turnos'),
        api.get('/unidades'),
        api.get('/doctores'),
      ])
      setTurnos(turnosRes.data)
      setUnidades(unidadesRes.data)
      setDoctores(doctoresRes.data)
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo cargar la información')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const nombreUnidad = (codunidad) => {
    const u = unidades.find((uni) => uni.codunidad === codunidad)
    return u ? u.nombreunidad : `Unidad #${codunidad ?? '?'}`
  }

  const nombreMedico = (codmedico) => {
    const d = doctores.find((doc) => doc.codmedico === codmedico)
    return d ? d.nombremed : `Médico #${codmedico ?? '?'}`
  }

  // Al eliminar un turno se eliminan tambien todos sus informes (regla del enunciado)
  const handleDelete = async (turno) => {
    let informes = 0
    try {
      const { data } = await api.get('/informes')
      informes = data.filter((i) => i.codunidad === turno.codunidad && i.numturno === turno.numturno).length
    } catch {
      // si falla el conteo, el servidor igualmente aplica el borrado en cascada
    }
    const aviso = informes > 0 ? ` Se eliminarán también sus ${informes} informe(s).` : ''
    if (!window.confirm(`¿Eliminar el turno ${turno.numturno} de la unidad ${nombreUnidad(turno.codunidad)}?${aviso}`)) return
    setErrorAccion('')
    try {
      await api.delete(`/turnos/${turno.codunidad}/${turno.numturno}`)
      await fetchData()
    } catch (err) {
      setErrorAccion(err.response?.data?.error || 'No se pudo eliminar el turno')
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Listado de Turnos</h1>
          <p className="panel-subtitle">Turnos creados</p>
        </div>
        <div className="panel-actions">
          <button
            className="btn btn-ghost"
            type="button"
            onClick={fetchData}
            disabled={loading}
          >
            {loading ? 'Cargando...' : 'Recargar'}
          </button>
          {isAdmin ? (
            <Link className="btn btn-primary" to="/turnos/nuevo">
            Crear turno
          </Link>
          ) : null}
        </div>
      </header>
      <div className="panel-body">
        {error ? <div className="auth-error">{error}</div> : null}
        {errorAccion ? <div className="auth-error">{errorAccion}</div> : null}
        {loading ? (
          <p className="status-text">Cargando...</p>
        ) : !error ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Turno</th>
                  <th>Unidad</th>
                  <th>Médico</th>
                  <th>Asignados</th>
                  <th>Atendidos</th>
                  <th>% Éxito</th>
                  {isAdmin ? <th>Acciones</th> : null}
                </tr>
              </thead>
              <tbody>
                {turnos.length === 0 ? (
                  <tr>
                    <td colSpan={7}>No hay turnos registrados</td>
                  </tr>
                ) : (
                  turnos.map((turno) => {
                    const porcentaje = turno.cantpacientes > 0
                      ? Math.round((turno.pacientesatend / turno.cantpacientes) * 100)
                      : 0
                    return (
                      <tr key={`${turno.codunidad}-${turno.numturno}`}>
                        <td>{turno.numturno}</td>
                        <td>{nombreUnidad(turno.codunidad)}</td>
                        <td>{nombreMedico(turno.codmedico)}</td>
                        <td>{turno.cantpacientes}</td>
                        <td>{turno.pacientesatend}</td>
                        <td>{porcentaje}%</td>
                        {isAdmin ? (
                        <td>
                          <RowActions editTo={`/turnos/${turno.codunidad}/${turno.numturno}/editar`} onDelete={() => handleDelete(turno)} />
                        </td>
                      ) : null}
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  )
}