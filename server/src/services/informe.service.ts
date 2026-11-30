import type { PoolClient } from 'pg'
import { pool, query } from '../config/db'
import type { Informe } from '../types/informe'
import { HttpError } from '../utils/httpError'

const INFORME_COLUMNS =
  'codunidad, numinforme, fecha, hora, pacientesatendinf, pacientesalta, pacientesadmit, pacientesregist, numturno'

export async function getAllInformes(): Promise<Informe[]> {
  const { rows } = await query<Informe>(
    `SELECT ${INFORME_COLUMNS} FROM informe ORDER BY codunidad ASC, numinforme ASC`,
  )
  return rows
}

export async function getInformeById(codunidad: number, numinforme: number): Promise<Informe | null> {
  const { rows } = await query<Informe>(
    `SELECT ${INFORME_COLUMNS} FROM informe WHERE codunidad = $1 AND numinforme = $2`,
    [codunidad, numinforme],
  )
  return rows[0] ?? null
}

export async function createInforme(
  codunidad: number,
  numinforme: number,
  fecha: string,
  hora: string,
  pacientesatendinf: number,
  pacientesalta: number,
  pacientesadmit: number,
  pacientesregist: number,
  numturno: number,
): Promise<Informe> {
  const { rows } = await query<Informe>(
    `INSERT INTO informe (${INFORME_COLUMNS}) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${INFORME_COLUMNS}`,
    [codunidad, numinforme, fecha, hora, pacientesatendinf, pacientesalta, pacientesadmit, pacientesregist, numturno],
  )
  return rows[0]
}

export async function updateInforme(
  codunidad: number,
  numinforme: number,
  fecha: string,
  hora: string,
  pacientesatendinf: number,
  pacientesalta: number,
  pacientesadmit: number,
  pacientesregist: number,
  numturno: number,
): Promise<Informe | null> {
  const { rows } = await query<Informe>(
    `UPDATE informe SET fecha = $1, hora = $2, pacientesatendinf = $3, pacientesalta = $4, pacientesadmit = $5, pacientesregist = $6, numturno = $7
     WHERE codunidad = $8 AND numinforme = $9 RETURNING ${INFORME_COLUMNS}`,
    [fecha, hora, pacientesatendinf, pacientesalta, pacientesadmit, pacientesregist, numturno, codunidad, numinforme],
  )
  return rows[0] ?? null
}

export async function deleteInforme(codunidad: number, numinforme: number): Promise<boolean> {
  const { rows } = await query<{ codunidad: number }>(
    'DELETE FROM informe WHERE codunidad = $1 AND numinforme = $2 RETURNING codunidad',
    [codunidad, numinforme],
  )
  return rows.length > 0
}

/* ---------- Generar informe (equivalente a GenInforme.java) ---------- */

export interface DatosInforme {
  pacientesInicio: number
  atendidosTurno: number
  totalRegistro: number
  sumaAtendidosPrevios: number
  atendidosDesdeUltimo: number
  ultimoNumInforme: number
  proximoNumInforme: number
}

type Queryable = Pick<PoolClient, 'query'>

/**
 * Calcula los datos del proximo informe de una unidad/turno.
 * `lock` bloquea la fila del turno para que dos informes simultaneos no
 * calculen el mismo numero.
 */
async function calcularDatosCon(
  db: Queryable,
  codunidad: number,
  numturno: number,
  lock: boolean,
): Promise<DatosInforme> {
  const turno = await db.query<{ cantpacientes: number; pacientesatend: number }>(
    `SELECT cantpacientes, pacientesatend FROM turno
     WHERE codunidad = $1 AND numturno = $2 ${lock ? 'FOR UPDATE' : ''}`,
    [codunidad, numturno],
  )

  if (!turno.rows[0]) {
    throw new HttpError(404, 'Turno no encontrado en esa unidad')
  }

  const registro = await db.query<{ total: number }>(
    'SELECT COUNT(*)::int AS total FROM paciente WHERE codunidad = $1',
    [codunidad],
  )

  const previos = await db.query<{ suma: number }>(
    `SELECT COALESCE(SUM(pacientesatendinf), 0)::int AS suma
     FROM informe WHERE codunidad = $1 AND numturno = $2`,
    [codunidad, numturno],
  )

  // La PK de informe es (codunidad, numinforme): la numeracion es por UNIDAD,
  // no por turno, o el segundo turno de una unidad chocaria con la clave primaria.
  const ultimo = await db.query<{ ultimo: number }>(
    'SELECT COALESCE(MAX(numinforme), 0)::int AS ultimo FROM informe WHERE codunidad = $1',
    [codunidad],
  )

  const pacientesInicio = turno.rows[0].cantpacientes
  const atendidosTurno = turno.rows[0].pacientesatend
  const sumaAtendidosPrevios = previos.rows[0].suma
  const ultimoNumInforme = ultimo.rows[0].ultimo

  return {
    pacientesInicio,
    atendidosTurno,
    totalRegistro: registro.rows[0].total,
    sumaAtendidosPrevios,
    atendidosDesdeUltimo: atendidosTurno - sumaAtendidosPrevios,
    ultimoNumInforme,
    proximoNumInforme: ultimoNumInforme + 1,
  }
}

export function calcularDatosInforme(codunidad: number, numturno: number): Promise<DatosInforme> {
  return calcularDatosCon(pool, codunidad, numturno, false)
}

export async function generarInforme(
  codunidad: number,
  numturno: number,
  altas: number,
  admitidos: number,
): Promise<{ informe: Informe; datos: DatosInforme }> {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    // Los datos se recalculan en el servidor dentro de la transaccion: no se confia
    // en los numeros que muestra el cliente.
    const datos = await calcularDatosCon(client, codunidad, numturno, true)

    if (datos.atendidosDesdeUltimo < 0) {
      throw new HttpError(
        409,
        'Los pacientes atendidos del turno son menos que los ya reportados en informes anteriores. Revise el turno.',
      )
    }

    const { rows } = await client.query<Informe>(
      `INSERT INTO informe (${INFORME_COLUMNS})
       VALUES ($1, $2, CURRENT_DATE, date_trunc('minute', LOCALTIME)::time, $3, $4, $5, $6, $7)
       RETURNING ${INFORME_COLUMNS}`,
      [
        codunidad,
        datos.proximoNumInforme,
        datos.atendidosDesdeUltimo,
        altas,
        admitidos,
        datos.totalRegistro,
        numturno,
      ],
    )

    await client.query('COMMIT')
    return { informe: rows[0], datos }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}
