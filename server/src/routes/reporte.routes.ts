import { Router } from 'express'
import {
  getConsultasExitosas,
  getHospitalesTop,
  getInformeConsultas,
  getListadoMedicos,
  getListadoPacientes,
  getPacientesNoAtendidos,
  getResumenHospitales,
  getResumenProceso,
  getUnidadesRevisar,
} from '../controllers/reporte.controller'

export const reporteRouter = Router()

reporteRouter.get('/pacientes', getListadoPacientes)
reporteRouter.get('/medicos', getListadoMedicos)
reporteRouter.get('/resumen-hospitales', getResumenHospitales)
reporteRouter.get('/hospitales-top', getHospitalesTop)
reporteRouter.get('/informe-consultas', getInformeConsultas)
reporteRouter.get('/no-atendidos', getPacientesNoAtendidos)
reporteRouter.get('/resumen-proceso', getResumenProceso)
reporteRouter.get('/revisar-turnos', getUnidadesRevisar)
reporteRouter.get('/consultas-exitosas', getConsultasExitosas)
