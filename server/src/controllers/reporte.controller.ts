import type { Request, Response } from 'express'
import { z } from 'zod'
import * as reportes from '../services/reporte.service'
import { HttpError } from '../utils/httpError'

// Un parametro vacio ("") significa "Todos", igual que en los combos de la app Java
const opcional = z.preprocess(
  (value) => (value === '' || value === undefined ? undefined : value),
  z.coerce.number().int().positive().optional(),
)

const filtroSchema = z.object({
  hospital: opcional,
  dpt: opcional,
  unidad: opcional,
  turno: opcional,
})

function leerFiltro(req: Request): reportes.Filtro {
  const parsed = filtroSchema.safeParse(req.query)

  if (!parsed.success) {
    throw new HttpError(400, 'Filtros invalidos', z.flattenError(parsed.error).fieldErrors)
  }

  return parsed.data
}

type Consulta = (filtro: reportes.Filtro) => Promise<unknown>

function conFiltro(consulta: Consulta) {
  return async (req: Request, res: Response): Promise<void> => {
    res.json(await consulta(leerFiltro(req)))
  }
}

export const getListadoPacientes = conFiltro(reportes.listadoPacientes)
export const getListadoMedicos = conFiltro(reportes.listadoMedicos)
export const getInformeConsultas = conFiltro(reportes.informeDuranteConsultas)
export const getPacientesNoAtendidos = conFiltro(reportes.pacientesNoAtendidos)
export const getResumenProceso = conFiltro(reportes.resumenProceso)
export const getUnidadesRevisar = conFiltro(reportes.unidadesRevisarTurnos)
export const getConsultasExitosas = conFiltro(reportes.consultasExitosas)

export async function getResumenHospitales(_req: Request, res: Response): Promise<void> {
  res.json(await reportes.resumenHospitales())
}

export async function getHospitalesTop(_req: Request, res: Response): Promise<void> {
  res.json(await reportes.hospitalesConMasPacientes())
}
