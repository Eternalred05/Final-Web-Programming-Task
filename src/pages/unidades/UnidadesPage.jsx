import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'

export default function UnidadesPage() {
  const [unidades, setUnidades] = useState([])
  const [departamentos, setDepartamentos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')
  const { isAdmin } = useAuth()

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [unidadesRes, deptosRes] = await Promise.all([
        api.get('/unidades'),
        api.get('/departamentos'),
      ])
      setUnidades(unidadesRes.data)
      setDepartamentos(deptosRes.data)
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo cargar la información')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const nombreDepartamento = (coddpt) => {
    const d = departamentos.find((dep) => dep.coddpt === coddpt)
    return d ? d.nombredpt : `Departamento #${coddpt ?? '?'}`
  }

  const handleDelete = async (unidad) => {
    if (!window.confirm(`¿Eliminar la unidad "${unidad.nombreunidad}"?`)) return
    setErrorAccion('')
    try {
      await api.delete(`/unidades/${unidad.codunidad}`)
      await fetchData()
    } catch (err) {
      setErrorAccion(err.response?.data?.error || 'No se pudo eliminar el registro')
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Listado de Unidades</h1>
          <p className="panel-subtitle">Unidades médicas registradas</p>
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
            <Link className="btn btn-primary" to="/unidades/nuevo">
            Añadir unidad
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
                  <th>Ubicación</th>
                  <th>Departamento</th>
                  {isAdmin ? <th>Acciones</th> : null}
                </tr>
              </thead>
              <tbody>
                {unidades.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No hay unidades registradas</td>
                  </tr>
                ) : (
                  unidades.map((unidad) => (
                    <tr key={unidad.codunidad}>
                      <td>{unidad.codunidad}</td>
                      <td>{unidad.nombreunidad}</td>
                      <td>{unidad.ubicacion}</td>
                      <td>{nombreDepartamento(unidad.coddpt)}</td>
                      {isAdmin ? (
                        <td>
                          <RowActions editTo={`/unidades/${unidad.codunidad}/editar`} onDelete={() => handleDelete(unidad)} />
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