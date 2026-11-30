import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Igual que en la app Java: agregar y editar solo esta disponible para administradores
export function AdminRoute() {
  const { isAdmin } = useAuth()

  if (!isAdmin) {
    return <Navigate to="/inicio" replace />
  }

  return <Outlet />
}
