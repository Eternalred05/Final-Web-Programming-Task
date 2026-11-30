import 'dotenv/config'
import { closePool, query } from '../config/db'
import { esHashBcrypt, hashPassword } from '../services/auth.service'

/**
 * Convierte a bcrypt todas las contrasenas que aun esten en texto plano en la
 * tabla usuario. Es seguro ejecutarlo varias veces: los hashes ya existentes se omiten.
 */
async function main(): Promise<void> {
  const { rows } = await query<{ idusuario: number; usuario: string; contrasena: string }>(
    'SELECT idusuario, usuario, contrasena FROM usuario',
  )

  let migradas = 0

  for (const row of rows) {
    if (esHashBcrypt(row.contrasena)) {
      continue
    }

    await query('UPDATE usuario SET contrasena = $1 WHERE idusuario = $2', [
      await hashPassword(row.contrasena),
      row.idusuario,
    ])
    migradas++
    console.log(`  - ${row.usuario}: contrasena cifrada`)
  }

  console.log(`Listo. ${migradas} contrasena(s) migrada(s), ${rows.length - migradas} ya estaban cifradas.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => closePool())
