import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const menus = [
  {
    label: 'Gestión',
    items: [
      { to: '/pacientes', label: 'Pacientes' },
      { to: '/doctores', label: 'Doctores' },
      { to: '/hospitales', label: 'Hospitales' },
      { to: '/departamentos', label: 'Departamentos' },
      { to: '/unidades', label: 'Unidades' },
      { to: '/turnos', label: 'Turnos' },
    ],
  },
  {
    label: 'Generar',
    items: [
      { to: '/consultas', label: 'Atender paciente' },
      { to: '/informes/generar', label: 'Generar informe' },
    ],
  },
  {
    label: 'Reportes',
    items: [
      { to: '/reportes/pacientes', label: '1. Listado de pacientes' },
      { to: '/reportes/medicos', label: '2. Listado de médicos' },
      { to: '/reportes/hospitales', label: '3. Resumen por hospitales' },
      { to: '/reportes/hospitales-top', label: '4. Hospitales con más pacientes' },
      { to: '/reportes/informes', label: '5. Informe durante las consultas' },
      { to: '/reportes/no-atendidos', label: '6. Pacientes no atendidos' },
      { to: '/reportes/resumen-proceso', label: '7. Resumen del proceso' },
      { to: '/reportes/revisar-turnos', label: '8. Unidades que deben revisar turnos' },
      { to: '/reportes/consultas-exitosas', label: '9. Consultas exitosas' },
    ],
  },
]

// La gestion de usuarios solo la ve el administrador
const conUsuarios = (menu, admin) =>
  menu.label === 'Gestión' && admin
    ? { ...menu, items: [...menu.items, { to: '/usuarios', label: 'Usuarios' }] }
    : menu

function NavMenu({ menu }) {
  const [hover, setHover] = useState(false)
  const [fijado, setFijado] = useState(false)
  const { pathname } = useLocation()
  const open = hover || fijado
  const activo = menu.items.some((item) => pathname === item.to || pathname.startsWith(`${item.to}/`))

  const cerrar = () => {
    setHover(false)
    setFijado(false)
  }

  return (
    <div className="app-nav-menu" onMouseEnter={() => setHover(true)} onMouseLeave={cerrar}>
      <button
        type="button"
        className={`app-nav-link app-nav-trigger${activo ? ' active' : ''}`}
        aria-expanded={open}
        // Con raton el menu ya esta abierto por el hover: el clic lo mantiene abierto.
        // En pantallas tactiles (sin hover) el toque lo abre y el siguiente lo cierra.
        onClick={() => setFijado((v) => (hover ? true : !v))}
      >
        {menu.label} ▾
      </button>
      {open ? (
        <div className="app-nav-dropdown">
          {menu.items.map((item) => (
            <NavLink key={item.to} to={item.to} className="app-nav-dropdown-item" onClick={cerrar}>
              {item.label}
            </NavLink>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <span className="app-brand-title">Mi Hospital</span>
          <span className="app-brand-subtitle">Sistema de Gestión Hospitalaria</span>
        </div>
        <nav className="app-nav">
          <NavLink to="/inicio" className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`}>
            Inicio
          </NavLink>
          {menus.map((menu) => (
            <NavMenu key={menu.label} menu={conUsuarios(menu, user?.admin)} />
          ))}
          <NavLink to="/acerca" className={({ isActive }) => `app-nav-link${isActive ? ' active' : ''}`}>
            Acerca de
          </NavLink>
        </nav>
        <div className="app-user">
          <div className="app-user-info">
            <span className="app-user-name">{user?.nombre ?? user?.usuario}</span>
            <span className="app-user-role">{user?.admin ? 'Administrador' : 'Usuario'}</span>
          </div>
          <button className="app-user-button" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
