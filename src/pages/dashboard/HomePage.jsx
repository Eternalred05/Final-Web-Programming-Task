import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const cards = [
  { to: '/pacientes/nuevo', title: 'Agregar Paciente', text: 'Registrar un nuevo paciente en el sistema.', admin: true },
  { to: '/consultas', title: 'Atender Paciente', text: 'Atender pacientes o registrar por qué no se atendieron.' },
  { to: '/informes/generar', title: 'Generar Informe', text: 'Generar el informe del estado de las consultas.' },
  { to: '/pacientes', title: 'Listado de Pacientes', text: 'Ver todos los pacientes registrados.' },
  { to: '/reportes/resumen-proceso', title: 'Resumen del Proceso', text: 'Consultar el resumen general del proceso.' },
  { to: '/reportes/revisar-turnos', title: 'Turnos a Revisar', text: 'Unidades con turnos por debajo del 80 %.' },
]

export default function HomePage() {
  const { isAdmin } = useAuth()

  return (
    <>
      <header className="page-header">
        <h1 className="page-title">Bienvenido a la aplicacion de gestion hospitalaria</h1>
        <p className="page-subtitle">Sistema de gestión hospitalaria</p>
      </header>
      <section className="page-grid">
        {cards
          .filter((card) => !card.admin || isAdmin)
          .map((card) => (
            <Link key={card.to} to={card.to} className="page-card">
              <h2 className="page-card-title">{card.title}</h2>
              <p className="page-card-text">{card.text}</p>
            </Link>
          ))}
      </section>
    </>
  )
}
