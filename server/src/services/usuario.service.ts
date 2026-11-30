import { query } from '../config/db'
import type { UsuarioPublico } from '../types/usuario'
import { HttpError } from '../utils/httpError'
import { hashPassword } from './auth.service'

interface UsuarioRow {
  idusuario: number
  nombre: string
  usuario: string
  admin: boolean
}

const aPublico = (r: UsuarioRow): UsuarioPublico => ({
  idUsuario: r.idusuario,
  nombre: r.nombre,
  usuario: r.usuario,
  admin: r.admin,
})

// Nunca se selecciona la columna contrasena: ni el hash sale de la base de datos
const COLUMNAS = 'idusuario, nombre, usuario, admin'

export async function listarUsuarios(): Promise<UsuarioPublico[]> {
  const { rows } = await query<UsuarioRow>(`SELECT ${COLUMNAS} FROM usuario ORDER BY admin DESC, usuario ASC`)
  return rows.map(aPublico)
}

export async function obtenerUsuario(id: number): Promise<UsuarioPublico | null> {
  const { rows } = await query<UsuarioRow>(`SELECT ${COLUMNAS} FROM usuario WHERE idusuario = $1`, [id])
  return rows[0] ? aPublico(rows[0]) : null
}

export async function crearUsuario(
  nombre: string,
  usuario: string,
  contrasena: string,
  admin: boolean,
): Promise<UsuarioPublico> {
  const { rows } = await query<UsuarioRow>(
    `INSERT INTO usuario (nombre, usuario, contrasena, admin) VALUES ($1, $2, $3, $4) RETURNING ${COLUMNAS}`,
    [nombre, usuario, await hashPassword(contrasena), admin],
  )
  return aPublico(rows[0])
}

async function otrosAdministradores(id: number): Promise<number> {
  const { rows } = await query<{ total: number }>(
    'SELECT COUNT(*)::int AS total FROM usuario WHERE admin = TRUE AND idusuario <> $1',
    [id],
  )
  return rows[0].total
}

export async function actualizarUsuario(
  id: number,
  solicitanteId: number,
  nombre: string,
  admin: boolean,
  contrasena?: string,
): Promise<UsuarioPublico | null> {
  const actual = await obtenerUsuario(id)

  if (!actual) {
    return null
  }

  if (actual.admin && !admin) {
    if (id === solicitanteId) {
      throw new HttpError(409, 'No puede quitarse a sí mismo el rol de administrador')
    }
    if ((await otrosAdministradores(id)) === 0) {
      throw new HttpError(409, 'Debe existir al menos un administrador en el sistema')
    }
  }

  const { rows } = await query<UsuarioRow>(
    `UPDATE usuario SET nombre = $1, admin = $2 ${contrasena ? ', contrasena = $4' : ''}
     WHERE idusuario = $3 RETURNING ${COLUMNAS}`,
    contrasena ? [nombre, admin, id, await hashPassword(contrasena)] : [nombre, admin, id],
  )
  return aPublico(rows[0])
}

export async function eliminarUsuario(id: number, solicitanteId: number): Promise<boolean> {
  if (id === solicitanteId) {
    throw new HttpError(409, 'No puede eliminar su propia cuenta')
  }

  const actual = await obtenerUsuario(id)

  if (!actual) {
    return false
  }

  if (actual.admin && (await otrosAdministradores(id)) === 0) {
    throw new HttpError(409, 'Debe existir al menos un administrador en el sistema')
  }

  await query('DELETE FROM usuario WHERE idusuario = $1', [id])
  return true
}
