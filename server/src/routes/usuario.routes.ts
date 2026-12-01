import { Router } from 'express'
import {
  createUsuarioController,
  deleteUsuarioController,
  getUsuario,
  getUsuarios,
  updateUsuarioController,
} from '../controllers/usuario.controller'
import { requireAdmin } from '../middleware/auth'

export const usuarioRouter = Router()

usuarioRouter.use(requireAdmin)
usuarioRouter.get('/', getUsuarios)
usuarioRouter.get('/:id', getUsuario)
usuarioRouter.post('/', createUsuarioController)
usuarioRouter.put('/:id', updateUsuarioController)
usuarioRouter.delete('/:id', deleteUsuarioController)
