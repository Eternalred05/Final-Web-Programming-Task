import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { AdminRoute } from './components/layout/AdminRoute'
import { ProtectedRoute } from './components/layout/ProtectedRoute'
import LoginPage from './pages/auth/LoginPage'
import HomePage from './pages/dashboard/HomePage'
import AcercaPage from './pages/dashboard/AcercaPage'
import PacientesPage from './pages/pacientes/PacientesPage'
import PacienteFormPage from './pages/pacientes/PacienteFormPage'
import DoctoresPage from './pages/medicos/DoctoresPage'
import DoctorFormPage from './pages/medicos/DoctorFormPage'
import HospitalesPage from './pages/hospitales/HospitalesPage'
import HospitalFormPage from './pages/hospitales/HospitalFormPage'
import DepartamentosPage from './pages/departamentos/DepartamentosPage'
import DepartamentoFormPage from './pages/departamentos/DepartamentoFormPage'
import UnidadesPage from './pages/unidades/UnidadesPage'
import UnidadFormPage from './pages/unidades/UnidadFormPage'
import TurnosPage from './pages/turnos/TurnosPage'
import TurnoFormPage from './pages/turnos/TurnoFormPage'
import ConsultasPage from './pages/turnos/ConsultasPage'
import UsuariosPage from './pages/usuarios/UsuariosPage'
import UsuarioFormPage from './pages/usuarios/UsuarioFormPage'
import GenerarInformePage from './pages/informes/GenerarInformePage'
import PacientesReportePage from './pages/reportes/PacientesReportePage'
import MedicosReportePage from './pages/reportes/MedicosReportePage'
import ResumenHospitalesPage from './pages/reportes/ResumenHospitalesPage'
import HospitalesTopPage from './pages/reportes/HospitalesTopPage'
import InformeConsultasPage from './pages/reportes/InformeConsultasPage'
import NoAtendidosPage from './pages/reportes/NoAtendidosPage'
import ResumenProcesoPage from './pages/reportes/ResumenProcesoPage'
import RevisarTurnosPage from './pages/reportes/RevisarTurnosPage'
import ConsultasExitosasPage from './pages/reportes/ConsultasExitosasPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/inicio" replace />} />
          <Route path="/inicio" element={<HomePage />} />
          <Route path="/acerca" element={<AcercaPage />} />

          {/* Listados (todos los usuarios) */}
          <Route path="/pacientes" element={<PacientesPage />} />
          <Route path="/doctores" element={<DoctoresPage />} />
          <Route path="/hospitales" element={<HospitalesPage />} />
          <Route path="/departamentos" element={<DepartamentosPage />} />
          <Route path="/unidades" element={<UnidadesPage />} />
          <Route path="/turnos" element={<TurnosPage />} />

          {/* Agregar y editar (solo administrador) */}
          <Route element={<AdminRoute />}>
            <Route path="/pacientes/nuevo" element={<PacienteFormPage />} />
            <Route path="/pacientes/:codunidad/:numhistclinica/editar" element={<PacienteFormPage />} />
            <Route path="/doctores/nuevo" element={<DoctorFormPage />} />
            <Route path="/doctores/:codmedico/editar" element={<DoctorFormPage />} />
            <Route path="/hospitales/nuevo" element={<HospitalFormPage />} />
            <Route path="/hospitales/:codhospital/editar" element={<HospitalFormPage />} />
            <Route path="/departamentos/nuevo" element={<DepartamentoFormPage />} />
            <Route path="/departamentos/:coddpt/editar" element={<DepartamentoFormPage />} />
            <Route path="/unidades/nuevo" element={<UnidadFormPage />} />
            <Route path="/unidades/:codunidad/editar" element={<UnidadFormPage />} />
            <Route path="/usuarios" element={<UsuariosPage />} />
            <Route path="/usuarios/nuevo" element={<UsuarioFormPage />} />
            <Route path="/usuarios/:id/editar" element={<UsuarioFormPage />} />
            <Route path="/turnos/nuevo" element={<TurnoFormPage />} />
            <Route path="/turnos/:codunidad/:numturno/editar" element={<TurnoFormPage />} />
          </Route>

          {/* Generar */}
          <Route path="/consultas" element={<ConsultasPage />} />
          <Route path="/informes/generar" element={<GenerarInformePage />} />

          {/* Reportes */}
          <Route path="/reportes/pacientes" element={<PacientesReportePage />} />
          <Route path="/reportes/medicos" element={<MedicosReportePage />} />
          <Route path="/reportes/hospitales" element={<ResumenHospitalesPage />} />
          <Route path="/reportes/hospitales-top" element={<HospitalesTopPage />} />
          <Route path="/reportes/informes" element={<InformeConsultasPage />} />
          <Route path="/reportes/no-atendidos" element={<NoAtendidosPage />} />
          <Route path="/reportes/resumen-proceso" element={<ResumenProcesoPage />} />
          <Route path="/reportes/revisar-turnos" element={<RevisarTurnosPage />} />
          <Route path="/reportes/consultas-exitosas" element={<ConsultasExitosasPage />} />

          {/* Rutas antiguas */}
          <Route path="/informes" element={<Navigate to="/reportes/informes" replace />} />
          <Route path="/resumen-proceso" element={<Navigate to="/reportes/resumen-proceso" replace />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes>
  )
}

export default App
