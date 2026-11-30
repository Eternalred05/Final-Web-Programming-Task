import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  calcularInformeController,
  createInformeController,
  deleteInformeController,
  generarInformeController,
  getInforme,
  getInformes,
  updateInformeController,
} from '../controllers/informe.controller'

export const informeRouter = Router()

// Generar informes lo puede hacer cualquier usuario autenticado (igual que en la app Java)
informeRouter.get('/calcular', calcularInformeController)
informeRouter.post('/generar', generarInformeController)

informeRouter.get('/', getInformes)
informeRouter.get('/:codunidad/:numinforme', getInforme)
informeRouter.post('/', requireAdmin, createInformeController)
informeRouter.put('/:codunidad/:numinforme', requireAdmin, updateInformeController)
informeRouter.delete('/:codunidad/:numinforme', requireAdmin, deleteInformeController)
