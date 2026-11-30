import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  createDepartamentoController,
  deleteDepartamentoController,
  getDepartamento,
  getDepartamentos,
  updateDepartamentoController,
} from '../controllers/departamento.controller'

export const departamentoRouter = Router()

departamentoRouter.get('/', getDepartamentos)
departamentoRouter.get('/:coddpt', getDepartamento)
departamentoRouter.post('/', requireAdmin, createDepartamentoController)
departamentoRouter.put('/:coddpt', requireAdmin, updateDepartamentoController)
departamentoRouter.delete('/:coddpt', requireAdmin, deleteDepartamentoController)
