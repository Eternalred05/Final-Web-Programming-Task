import 'dotenv/config'
import { Pool, types, type QueryResultRow } from 'pg'

// DATE (1082) como 'YYYY-MM-DD' para evitar desfases de zona horaria al serializar a JSON
types.setTypeParser(1082, (value) => value)
// COUNT()/SUM() (int8 = 20) y NUMERIC (1700) como numeros de JS y no como strings
types.setTypeParser(20, (value) => parseInt(value, 10))
types.setTypeParser(1700, (value) => parseFloat(value))

export const pool = new Pool()

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  return pool.query<T>(text, params)
}

export async function closePool(): Promise<void> {
  await pool.end()
}
