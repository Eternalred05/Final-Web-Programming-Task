import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'

export default function HospitalesPage() {
  const { isAdmin } = useAuth()
  const [hospitales, setHospitales] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/hospitales')
      setHospitales(data)
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo cargar la lista de hospitales')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async (hospital) => {
    if (!window.confirm(`¿Eliminar el hospital "${hospital.nombrehosp}"?`)) return
    setErrorAccion('')
    try {
      await api.delete(`/hospitales/${hospital.codhospital}`)
      await fetchData()
    } catch (err) {
      setErrorAccion(err.response?.data?.error || 'No se pudo eliminar el hospital')
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Listado de Hospitales</h1>
          <p className="panel-subtitle">Hospitales registrados</p>
        </div>
        {isAdmin ? (
          <Link className="btn btn-primary" to="/hospitales/nuevo">
            Añadir hospital
          </Link>
        ) : null}
      </header>
      <div className="panel-body">
        {loading ? <p className="status-text">Cargando...</p> : null}
        {error ? <div className="auth-error">{error}</div> : null}
        {errorAccion ? <div className="auth-error">{errorAccion}</div> : null}
        {!loading && !error ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  {isAdmin ? <th>Acciones</th> : null}
                </tr>
              </thead>
              <tbody>
                {hospitales.length === 0 ? (
                  <tr>
                    <td colSpan={3}>No hay hospitales registrados</td>
                  </tr>
                ) : (
                  hospitales.map((hospital) => (
                    <tr key={hospital.codhospital}>
                      <td>{hospital.codhospital}</td>
                      <td>{hospital.nombrehosp}</td>
                      {isAdmin ? (
                        <td>
                          <RowActions
                            editTo={`/hospitales/${hospital.codhospital}/editar`}
                            onDelete={() => handleDelete(hospital)}
                          />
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
