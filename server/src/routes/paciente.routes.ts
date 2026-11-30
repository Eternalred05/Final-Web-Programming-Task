import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  getPacientes,
  getPaciente,
  createPacienteController,
  updatePacienteController,
  deletePacienteController,
  getPacientesNoAtendidos,
  atenderPacienteController,
  agregarCausaController,
} from '../controllers/paciente.controller'

export const pacienteRouter = Router()

pacienteRouter.get('/no-atendidos/:codunidad', getPacientesNoAtendidos)
pacienteRouter.post('/atender', atenderPacienteController)
pacienteRouter.post('/causa', agregarCausaController)

pacienteRouter.get('/', getPacientes)
pacienteRouter.get('/:codunidad/:numhistclinica', getPaciente)
pacienteRouter.post('/', requireAdmin, createPacienteController)
pacienteRouter.put('/:codunidad/:numhistclinica', requireAdmin, updatePacienteController)
pacienteRouter.delete('/:codunidad/:numhistclinica', requireAdmin, deletePacienteController)