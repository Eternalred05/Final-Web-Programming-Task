import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Botones Editar / Eliminar de una fila. Solo los ve el administrador.
export default function RowActions({ editTo, onDelete, disabled = false, tituloEliminar }) {
  const { isAdmin } = useAuth()

  if (!isAdmin) {
    return null
  }

  return (
    <div className="row-actions">
      {editTo ? (
        <Link className="btn btn-ghost btn-sm" to={editTo}>
          Editar
        </Link>
      ) : null}
      {onDelete ? (
        <button className="btn btn-danger btn-sm" type="button" onClick={onDelete} disabled={disabled} title={disabled ? tituloEliminar : undefined}>
          Eliminar
        </button>
      ) : null}
    </div>
  )
}
