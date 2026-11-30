import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  createUnidadController,
  deleteUnidadController,
  getUnidad,
  getUnidades,
  updateUnidadController,
} from '../controllers/unidad.controller'

export const unidadRouter = Router()

unidadRouter.get('/', getUnidades)
unidadRouter.get('/:codunidad', getUnidad)
unidadRouter.post('/', requireAdmin, createUnidadController)
unidadRouter.put('/:codunidad', requireAdmin, updateUnidadController)
unidadRouter.delete('/:codunidad', requireAdmin, deleteUnidadController)
