import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  createHospitalController,
  deleteHospitalController,
  getHospital,
  getHospitals,
  updateHospitalController,
} from '../controllers/hospital.controller'

export const hospitalRouter = Router()

hospitalRouter.get('/', getHospitals)
hospitalRouter.get('/:codhospital', getHospital)
hospitalRouter.post('/', requireAdmin, createHospitalController)
hospitalRouter.put('/:codhospital', requireAdmin, updateHospitalController)
hospitalRouter.delete('/:codhospital', requireAdmin, deleteHospitalController)
