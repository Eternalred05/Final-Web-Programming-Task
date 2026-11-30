import type { Request, Response } from 'express'
import { z } from 'zod'
import {
  actualizarUsuario,
  crearUsuario,
  eliminarUsuario,
  listarUsuarios,
  obtenerUsuario,
} from '../services/usuario.service'
import { HttpError } from '../utils/httpError'
import { contrasenaNueva, idEntero, nombrePersona, nombreUsuario } from '../utils/validators'

const idSchema = z.object({ id: idEntero('El usuario') })

const crearSchema = z.object({
  nombre: nombrePersona('El nombre'),
  usuario: nombreUsuario(),
  contrasena: contrasenaNueva(),
  admin: z.boolean({ error: 'El rol es obligatorio' }),
})

const editarSchema = z.object({
  nombre: nombrePersona('El nombre'),
  admin: z.boolean({ error: 'El rol es obligatorio' }),
  // Vacia o ausente = no cambiar la contrasena
  contrasena: z.preprocess((v) => (v === '' ? undefined : v), contrasenaNueva().optional()),
})

const yoMismo = (req: Request) => Number(req.user?.sub)

function leer<T extends z.ZodType>(schema: T, datos: unknown): z.infer<T> {
  const parsed = schema.safeParse(datos)

  if (!parsed.success) {
    throw new HttpError(400, 'Datos invalidos', z.flattenError(parsed.error).fieldErrors)
  }

  return parsed.data
}

export async function getUsuarios(_req: Request, res: Response): Promise<void> {
  res.json(await listarUsuarios())
}

export async function getUsuario(req: Request, res: Response): Promise<void> {
  const { id } = leer(idSchema, req.params)
  const usuario = await obtenerUsuario(id)

  if (!usuario) {
    throw new HttpError(404, 'Usuario no encontrado')
  }

  res.json(usuario)
}

export async function createUsuarioController(req: Request, res: Response): Promise<void> {
  const d = leer(crearSchema, req.body)
  res.status(201).json(await crearUsuario(d.nombre, d.usuario, d.contrasena, d.admin))
}

export async function updateUsuarioController(req: Request, res: Response): Promise<void> {
  const { id } = leer(idSchema, req.params)
  const d = leer(editarSchema, req.body)
  const usuario = await actualizarUsuario(id, yoMismo(req), d.nombre, d.admin, d.contrasena)

  if (!usuario) {
    throw new HttpError(404, 'Usuario no encontrado')
  }

  res.json(usuario)
}

export async function deleteUsuarioController(req: Request, res: Response): Promise<void> {
  const { id } = leer(idSchema, req.params)

  if (!(await eliminarUsuario(id, yoMismo(req)))) {
    throw new HttpError(404, 'Usuario no encontrado')
  }

  res.status(204).send()
}
