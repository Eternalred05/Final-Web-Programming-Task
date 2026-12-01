import cors from 'cors'
import express from 'express'
import { query } from './config/db'
import { env } from './config/env'
import { requireAuth } from './middleware/auth'
import { errorHandler } from './middleware/errorHandler'
import { authRouter } from './routes/auth.routes'
import { hospitalRouter } from './routes/hospital.routes'
import { departamentoRouter } from './routes/departamento.routes'
import { unidadRouter } from './routes/unidad.routes'
import { doctorRouter } from './routes/doctor.routes'
import { pacienteRouter } from './routes/paciente.routes'
import { turnoRouter } from './routes/turno.routes'
import { informeRouter } from './routes/informe.routes'
import { reporteRouter } from './routes/reporte.routes'
import { usuarioRouter } from './routes/usuario.routes'

export const app = express()

app.disable('x-powered-by')
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-store')
  next()
})
app.use(cors({ origin: env.corsOrigin }))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', async (_req, res) => {
  const { rows } = await query<{ now: string }>('SELECT NOW() AS now')

  res.json({
    status: 'ok',
    database: 'connected',
    timestamp: rows[0].now,
  })
})

app.use('/api/auth', authRouter)
app.use('/api/hospitales', requireAuth, hospitalRouter)
app.use('/api/departamentos', requireAuth, departamentoRouter)
app.use('/api/unidades', requireAuth, unidadRouter)
app.use('/api/doctores', requireAuth, doctorRouter)
app.use('/api/pacientes', requireAuth, pacienteRouter)
app.use('/api/turnos', requireAuth, turnoRouter)
app.use('/api/informes', requireAuth, informeRouter)
app.use('/api/reportes', requireAuth, reporteRouter)
app.use('/api/usuarios', requireAuth, usuarioRouter)

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})

app.use(errorHandler)
