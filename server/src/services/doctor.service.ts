import type { PoolClient } from 'pg'
import { pool, query } from '../config/db'
import type { Doctor } from '../types/doctor'
import { HttpError } from '../utils/httpError'

export async function getAllDoctors(): Promise<Doctor[]> {
  const { rows } = await query<Doctor>(
    'SELECT codmedico, nombremed, telefono, especialidad, numlicencia, experiencia, codunidad FROM doctor ORDER BY codmedico ASC',
  )
  return rows
}

export async function getDoctorById(codmedico: number): Promise<Doctor | null> {
  const { rows } = await query<Doctor>(
    'SELECT codmedico, nombremed, telefono, especialidad, numlicencia, experiencia, codunidad FROM doctor WHERE codmedico = $1',
    [codmedico],
  )
  return rows[0] ?? null
}

const DOCTOR_COLUMNS = 'codmedico, nombremed, telefono, especialidad, numlicencia, experiencia, codunidad'

async function conUnidadBloqueada<T>(
  codunidad: number,
  accion: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    await client.query('SELECT 1 FROM unidad WHERE codunidad = $1 FOR UPDATE', [codunidad])
    const resultado = await accion(client)
    await client.query('COMMIT')
    return resultado
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export async function createDoctor(
  nombremed: string,
  telefono: string | null,
  especialidad: string,
  numlicencia: string,
  experiencia: number,
  codunidad: number,
): Promise<Doctor> {
  return conUnidadBloqueada(codunidad, async (client) => {
    const { rows } = await client.query<Doctor>(
      `INSERT INTO doctor (nombremed, telefono, especialidad, numlicencia, experiencia, codunidad) VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${DOCTOR_COLUMNS}`,
      [nombremed, telefono, especialidad, numlicencia, experiencia, codunidad],
    )
    return rows[0]
  })
}

export async function updateDoctor(
  codmedico: number,
  nombremed: string,
  telefono: string,
  especialidad: string,
  numlicencia: string,
  experiencia: number,
  codunidad: number,
): Promise<Doctor | null> {
  return conUnidadBloqueada(codunidad, async (client) => {
    const actual = await client.query<{ codunidad: number }>(
      'SELECT codunidad FROM doctor WHERE codmedico = $1 FOR UPDATE',
      [codmedico],
    )

    if (!actual.rows[0]) {
      return null
    }

    if (actual.rows[0].codunidad !== codunidad) {
      const turnos = await client.query('SELECT 1 FROM turno WHERE codmedico = $1 LIMIT 1', [codmedico])

      if (turnos.rowCount) {
        throw new HttpError(409, 'El médico tiene turnos asignados en su unidad actual y no puede cambiar de unidad')
      }
    }

    const { rows } = await client.query<Doctor>(
      `UPDATE doctor SET nombremed = $1, telefono = $2, especialidad = $3, numlicencia = $4, experiencia = $5, codunidad = $6 WHERE codmedico = $7 RETURNING ${DOCTOR_COLUMNS}`,
      [nombremed, telefono, especialidad, numlicencia, experiencia, codunidad, codmedico],
    )
    return rows[0] ?? null
  })
}

export async function deleteDoctor(codmedico: number): Promise<boolean> {
  const { rows } = await query<{ codmedico: number }>(
    'DELETE FROM doctor WHERE codmedico = $1 RETURNING codmedico',
    [codmedico],
  )
  return rows.length > 0
}