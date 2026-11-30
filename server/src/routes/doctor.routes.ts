import { Router } from 'express'
import { requireAdmin } from '../middleware/auth'
import {
  createDoctorController,
  deleteDoctorController,
  getDoctor,
  getDoctors,
  updateDoctorController,
} from '../controllers/doctor.controller'

export const doctorRouter = Router()

doctorRouter.get('/', getDoctors)
doctorRouter.get('/:codmedico', getDoctor)
doctorRouter.post('/', requireAdmin, createDoctorController)
doctorRouter.put('/:codmedico', requireAdmin, updateDoctorController)
doctorRouter.delete('/:codmedico', requireAdmin, deleteDoctorController)
