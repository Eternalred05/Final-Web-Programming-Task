import { DatabaseError } from 'pg'
import { HttpError } from './httpError'

interface FkMessage {
  referenciado: string
  inexistente: string
}

const FK_MESSAGES: Record<string, FkMessage> = {
  fk_dpt_hospital: {
    referenciado: 'El hospital tiene departamentos asociados. Elimínelos primero.',
    inexistente: 'El hospital seleccionado no existe.',
  },
  fk_unidad_dpt: {
    referenciado: 'El departamento tiene unidades asociadas. Elimínelas primero.',
    inexistente: 'El departamento seleccionado no existe.',
  },
  fk_medico_unidad: {
    referenciado: 'La unidad tiene médicos asignados. Elimínelos primero.',
    inexistente: 'La unidad seleccionada no existe.',
  },
  fk_paciente_unidad: {
    referenciado: 'La unidad tiene pacientes registrados. Elimínelos primero.',
    inexistente: 'La unidad seleccionada no existe.',
  },
  fk_turno_unidad: {
    referenciado: 'La unidad tiene turnos asignados. Elimínelos primero.',
    inexistente: 'La unidad seleccionada no existe.',
  },
  fk_turno_medico: {
    referenciado: 'El médico tiene turnos asignados. Elimine primero esos turnos.',
    inexistente: 'El médico seleccionado no existe.',
  },
  fk_informe_turno: {
    referenciado: 'El turno tiene informes asociados.',
    inexistente: 'El turno indicado no existe en esa unidad.',
  },
}

const UNIQUE_MESSAGES: Record<string, string> = {
  usuario_usuario_key: 'Ya existe un usuario con ese nombre de usuario',
  uq_licencia: 'Ya existe un médico con ese número de licencia',
  pk_paciente: 'Ya existe un paciente con ese número de historia clínica en la unidad',
  pk_turno: 'Ya existe un turno con ese número en la unidad',
  pk_informe: 'Ya existe un informe con ese número en la unidad',
}

export function mapDbError(error: unknown): HttpError | null {
  if (!(error instanceof DatabaseError)) {
    return null
  }

  switch (error.code) {
    case '23505':
      return new HttpError(
        409,
        (error.constraint && UNIQUE_MESSAGES[error.constraint]) ||
        'Ya existe un registro con ese valor',
      )
    case '23503': {
      const fk = error.constraint ? FK_MESSAGES[error.constraint] : undefined
      const esBorrado = /still referenced/i.test(error.detail ?? '')

      if (fk) {
        return new HttpError(409, esBorrado ? fk.referenciado : fk.inexistente)
      }

      return new HttpError(409, 'No se puede completar: hay datos relacionados')
    }
    case '23514':
      return new HttpError(400, 'Los datos no cumplen una regla de validacion')
    case '23502':
      return new HttpError(400, 'Falta un campo obligatorio')
    case '22P02':
      return new HttpError(400, 'Formato de dato invalido')
    case '22007':
    case '22008':
      return new HttpError(400, 'Fecha u hora invalida')
    case '22003':
      return new HttpError(400, 'Un número está fuera del rango permitido')
    case '22021':
    case '22P05':
      return new HttpError(400, 'El texto contiene caracteres no válidos')
    case '22001':
      return new HttpError(400, 'El texto es demasiado largo')
    case 'P0001': {
      const message = error.message

      if (/no encontrad/i.test(message)) {
        return new HttpError(404, message)
      }

      if (/ya existe/i.test(message)) {
        return new HttpError(409, message)
      }

      return new HttpError(400, message)
    }
    default:
      return null
  }
}
