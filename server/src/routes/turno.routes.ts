import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  createTurnoController,
  deleteTurnoController,
  getTurno,
  getTurnos,
  updateTurnoController,
} from '../controllers/turno.controller'

export const turnoRouter = Router()

turnoRouter.get('/', getTurnos)
turnoRouter.get('/:codunidad/:numturno', getTurno)
turnoRouter.post('/', requireAdmin, createTurnoController)
turnoRouter.put('/:codunidad/:numturno', requireAdmin, updateTurnoController)
turnoRouter.delete('/:codunidad/:numturno', requireAdmin, deleteTurnoController)
