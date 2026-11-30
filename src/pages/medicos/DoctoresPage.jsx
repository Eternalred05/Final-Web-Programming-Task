import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'

export default function DoctoresPage() {
  const [doctores, setDoctores] = useState([])
  const [unidades, setUnidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const { isAdmin } = useAuth()

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [doctoresRes, unidadesRes] = await Promise.all([
        api.get('/doctores'),
        api.get('/unidades'),
      ])
      setDoctores(doctoresRes.data)
      setUnidades(unidadesRes.data)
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

  const handleDelete = async (doctor) => {
    if (!window.confirm(`¿Eliminar al doctor "${doctor.nombremed}"?`)) return
    setErrorAccion('')
    try {
      await api.delete(`/doctores/${doctor.codmedico}`)
      await fetchData()
    } catch (err) {
      setErrorAccion(err.response?.data?.error || 'No se pudo eliminar el registro')
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Listado de Doctores</h1>
          <p className="panel-subtitle">Médicos registrados</p>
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
            <Link className="btn btn-primary" to="/doctores/nuevo">
            Añadir doctor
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
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Especialidad</th>
                  <th>Licencia</th>
                  <th>Teléfono</th>
                  <th>Experiencia</th>
                  <th>Unidad</th>
                  {isAdmin ? <th>Acciones</th> : null}
                </tr>
              </thead>
              <tbody>
                {doctores.length === 0 ? (
                  <tr>
                    <td colSpan={8}>No hay doctores registrados</td>
                  </tr>
                ) : (
                  doctores.map((doctor) => (
                    <tr key={doctor.codmedico}>
                      <td>{doctor.codmedico}</td>
                      <td>{doctor.nombremed}</td>
                      <td>{doctor.especialidad}</td>
                      <td>{doctor.numlicencia}</td>
                      <td>{doctor.telefono ?? '-'}</td>
                      <td>{doctor.experiencia}</td>
                      <td>{nombreUnidad(doctor.codunidad)}</td>
                      {isAdmin ? (
                        <td>
                          <RowActions editTo={`/doctores/${doctor.codmedico}/editar`} onDelete={() => handleDelete(doctor)} />
                        </td>
                      ) : null}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  )
}