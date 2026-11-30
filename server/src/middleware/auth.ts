import type { NextFunction, Request, Response } from 'express'
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { query } from '../config/db'
import { env } from '../config/env'

export interface AuthPayload extends JwtPayload {
  sub: string
  usuario: string
  nombre: string
  admin: boolean
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization

  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token no proporcionado' })
    return
  }

  const token = header.slice('Bearer '.length)
  let payload: AuthPayload

  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }) as AuthPayload
  } catch {
    res.status(401).json({ error: 'Token invalido o expirado' })
    return
  }

  try {
    // El rol y la existencia de la cuenta se toman de la BD en cada peticion: si un
    // administrador elimina o cambia a un usuario, el cambio aplica de inmediato
    // y no cuando caduque su token.
    const { rows } = await query<{ nombre: string; usuario: string; admin: boolean }>(
      'SELECT nombre, usuario, admin FROM usuario WHERE idusuario = $1',
      [Number(payload.sub)],
    )

    if (!rows[0]) {
      res.status(401).json({ error: 'La cuenta ya no existe' })
      return
    }

    req.user = { ...payload, ...rows[0] }
    next()
  } catch (error) {
    next(error)
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user?.admin) {
    res.status(403).json({ error: 'Se requiere rol de administrador' })
    return
  }

  next()
}
