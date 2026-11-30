import type { Request, Response } from 'express'
import { z } from 'zod'
import { login } from '../services/auth.service'
import { limpiarFallos, registrarFallo, segundosBloqueado } from '../utils/loginLimiter'

const loginSchema = z.object({
  usuario: z.string().trim().min(1, 'El usuario es obligatorio').max(50),
  // bcrypt solo usa los primeros 72 bytes: se limita para no aceptar entradas enormes
  contrasena: z.string().min(1, 'La contrasena es obligatoria').max(72),
})

export async function loginController(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body)

  if (!parsed.success) {
    res.status(400).json({
      error: 'Datos invalidos',
      detalles: z.flattenError(parsed.error).fieldErrors,
    })
    return
  }

  const clave = `${req.ip}|${parsed.data.usuario.toLowerCase()}`
  const espera = segundosBloqueado(clave)

  if (espera > 0) {
    res.setHeader('Retry-After', String(espera))
    res.status(429).json({
      error: `Demasiados intentos fallidos. Intente de nuevo en ${Math.ceil(espera / 60)} minuto(s).`,
    })
    return
  }

  const result = await login(parsed.data.usuario, parsed.data.contrasena)

  if (!result) {
    registrarFallo(clave)
    res.status(401).json({ error: 'Usuario o contrasena incorrectos' })
    return
  }

  limpiarFallos(clave)
  res.json(result)
}

export function meController(req: Request, res: Response): void {
  res.json({
    idUsuario: Number(req.user?.sub),
    nombre: req.user?.nombre,
    usuario: req.user?.usuario,
    admin: req.user?.admin ?? false,
  })
}
