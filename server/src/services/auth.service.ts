import { createHash, timingSafeEqual } from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt, { type SignOptions } from 'jsonwebtoken'
import { query } from '../config/db'
import { env } from '../config/env'
import type { UsuarioPublico } from '../types/usuario'

interface UsuarioRow {
  idusuario: number
  nombre: string
  usuario: string
  contrasena: string
  admin: boolean
}

export interface LoginResult {
  token: string
  usuario: UsuarioPublico
}

const BCRYPT_ROUNDS = 10
const BCRYPT_REGEX = /^\$2[aby]\$\d{2}\$/

// Hash de relleno: se compara cuando el usuario no existe para que el tiempo de
// respuesta no revele si el usuario es valido o no.
const DUMMY_HASH = bcrypt.hashSync('contrasena-de-relleno', BCRYPT_ROUNDS)

export function esHashBcrypt(valor: string): boolean {
  return BCRYPT_REGEX.test(valor)
}

export function hashPassword(contrasena: string): Promise<string> {
  return bcrypt.hash(contrasena, BCRYPT_ROUNDS)
}

function igualesEnTiempoConstante(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export async function login(
  usuario: string,
  contrasena: string,
): Promise<LoginResult | null> {
  const { rows } = await query<UsuarioRow>(
    `SELECT idusuario, nombre, usuario, contrasena, admin
     FROM usuario
     WHERE usuario = $1`,
    [usuario],
  )

  const row = rows[0]

  if (!row) {
    await bcrypt.compare(contrasena, DUMMY_HASH)
    return null
  }

  let valida: boolean

  if (esHashBcrypt(row.contrasena)) {
    valida = await bcrypt.compare(contrasena, row.contrasena)
  } else {
    // Cuenta antigua con la contrasena en texto plano: se valida y se migra a bcrypt
    // en el momento, de modo que nunca vuelve a quedar guardada en claro.
    valida = igualesEnTiempoConstante(contrasena, row.contrasena)

    if (valida) {
      await query('UPDATE usuario SET contrasena = $1 WHERE idusuario = $2', [
        await hashPassword(contrasena),
        row.idusuario,
      ])
    }
  }

  if (!valida) {
    return null
  }

  const token = jwt.sign(
    {
      sub: String(row.idusuario),
      usuario: row.usuario,
      nombre: row.nombre,
      admin: row.admin,
    },
    env.jwtSecret,
    {
      algorithm: 'HS256',
      expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
    },
  )

  return {
    token,
    usuario: {
      idUsuario: row.idusuario,
      nombre: row.nombre,
      usuario: row.usuario,
      admin: row.admin,
    },
  }
}
