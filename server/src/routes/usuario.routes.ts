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

// Toda la gestion de usuarios es solo para administradores
usuarioRouter.use(requireAdmin)
usuarioRouter.get('/', getUsuarios)
usuarioRouter.get('/:id', getUsuario)
usuarioRouter.post('/', createUsuarioController)
usuarioRouter.put('/:id', updateUsuarioController)
usuarioRouter.delete('/:id', deleteUsuarioController)
