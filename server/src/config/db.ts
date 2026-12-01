import 'dotenv/config'
import { Pool, types, type QueryResultRow } from 'pg'

types.setTypeParser(1082, (value) => value)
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
