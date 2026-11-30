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

reporteRouter.get('/pacientes', getListadoPacientes) // 1
reporteRouter.get('/medicos', getListadoMedicos) // 2
reporteRouter.get('/resumen-hospitales', getResumenHospitales) // 3
reporteRouter.get('/hospitales-top', getHospitalesTop) // 4
reporteRouter.get('/informe-consultas', getInformeConsultas) // 5
reporteRouter.get('/no-atendidos', getPacientesNoAtendidos) // 6
reporteRouter.get('/resumen-proceso', getResumenProceso) // 7
reporteRouter.get('/revisar-turnos', getUnidadesRevisar) // 8
reporteRouter.get('/consultas-exitosas', getConsultasExitosas) // 9
