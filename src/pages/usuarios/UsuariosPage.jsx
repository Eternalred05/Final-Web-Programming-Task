import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import RowActions from '../../components/ui/RowActions'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import { mensajeError } from '../../utils/format'

export default function UsuariosPage() {
  const { user } = useAuth()
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/usuarios')
      setUsuarios(data)
    } catch (err) {
      setError(mensajeError(err, 'No se pudo cargar la lista de usuarios'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleDelete = async (usuario) => {
    if (!window.confirm(`¿Eliminar al usuario "${usuario.usuario}"? Perderá el acceso al sistema.`)) return
    setErrorAccion('')
    try {
      await api.delete(`/usuarios/${usuario.idUsuario}`)
      await fetchData()
    } catch (err) {
      setErrorAccion(mensajeError(err, 'No se pudo eliminar el usuario'))
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">Usuarios del Sistema</h1>
          <p className="panel-subtitle">Cuentas con acceso y su rol</p>
        </div>
        <Link className="btn btn-primary" to="/usuarios/nuevo">
          Añadir usuario
        </Link>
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
                  <th>Usuario</th>
                  <th>Nombre</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const soyYo = u.idUsuario === user?.idUsuario
                  return (
                    <tr key={u.idUsuario}>
                      <td>
                        {u.usuario}
                        {soyYo ? ' (usted)' : ''}
                      </td>
                      <td>{u.nombre}</td>
                      <td>{u.admin ? 'Administrador' : 'Usuario'}</td>
                      <td>
                        <RowActions
                          editTo={`/usuarios/${u.idUsuario}/editar`}
                          onDelete={() => handleDelete(u)}
                          disabled={soyYo}
                          tituloEliminar="No puede eliminar su propia cuenta"
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </section>
  )
}
