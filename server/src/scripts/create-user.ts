import 'dotenv/config'
import { closePool, query } from '../config/db'
import { hashPassword } from '../services/auth.service'

/**
 * Crea un usuario con la contrasena ya cifrada (bcrypt).
 * Uso: npm run create-user -- <usuario> "<Nombre completo>" <contrasena> [--admin]
 */
async function main(): Promise<void> {
  const args = process.argv.slice(2)
  const admin = args.includes('--admin')
  const [usuario, nombre, contrasena] = args.filter((a) => a !== '--admin')

  if (!usuario || !nombre || !contrasena) {
    console.error('Uso: npm run create-user -- <usuario> "<Nombre completo>" <contrasena> [--admin]')
    process.exitCode = 1
    return
  }

  if (contrasena.length < 6 || contrasena.length > 72) {
    console.error('La contrasena debe tener entre 6 y 72 caracteres.')
    process.exitCode = 1
    return
  }

  await query('INSERT INTO usuario (nombre, usuario, contrasena, admin) VALUES ($1, $2, $3, $4)', [
    nombre,
    usuario,
    await hashPassword(contrasena),
    admin,
  ])
  console.log(`Usuario "${usuario}" creado${admin ? ' como administrador' : ''}.`)
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => closePool())
