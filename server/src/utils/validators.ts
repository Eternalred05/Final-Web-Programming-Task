import { z } from 'zod'

export const LIMITES = {
  nombrePersona: { min: 3, max: 60 },
  nombreHospital: { min: 3, max: 80 },
  nombreDepartamento: { min: 3, max: 60 },
  nombreUnidad: { min: 3, max: 60 },
  ubicacion: { min: 3, max: 80 },
  direccion: { min: 5, max: 100 },
  especialidad: { min: 3, max: 50 },
  causa: { min: 3, max: 100 },
  telefono: { min: 7, max: 8 },
  numLicencia: { min: 4, max: 20 },
  numHistClinica: { min: 1, max: 20 },
  usuario: { min: 3, max: 30 },
  contrasena: { min: 6, max: 72 },
  experiencia: { min: 0, max: 60 },
  pacientesTurno: { min: 1, max: 100 },
  numTurno: { min: 1, max: 99 },
  conteoInforme: { min: 0, max: 100 },
  edadPaciente: { min: 16, max: 120 },
} as const

const colapsar = (valor: string) => valor.trim().replace(/\s+/g, ' ')

const REGEX_PERSONA = /^\p{L}[\p{L}\p{M}' .-]*$/u
const REGEX_NOMBRE = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,'’()/&°#-]*$/u
const REGEX_TEXTO = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,;:'’()/&°ºª#-]*$/u

function texto(
  campo: string,
  { min, max }: { min: number; max: number },
  regex: RegExp,
  permitido: string,
) {
  return z
    .string({ error: `Debe completar ${campo.toLowerCase()}` })
    .transform(colapsar)
    .pipe(
      z
        .string()
        .min(1, `Debe completar ${campo.toLowerCase()}`)
        .min(min, `${campo} debe tener al menos ${min} caracteres`)
        .max(max, `${campo} no puede superar los ${max} caracteres`)
        .regex(regex, `${campo} solo admite ${permitido}`)
        .refine((v) => /\p{L}/u.test(v), `${campo} debe contener letras`),
    )
}

export const nombrePersona = (campo = 'El nombre') =>
  texto(campo, LIMITES.nombrePersona, REGEX_PERSONA, 'letras, espacios, apóstrofe, punto y guion')

export const nombreNomenclador = (
  campo: string,
  limite: { min: number; max: number },
) => texto(campo, limite, REGEX_NOMBRE, 'letras, números y signos básicos ( . , \' ( ) / & # - )')

export const textoLibre = (campo: string, limite: { min: number; max: number }) =>
  texto(campo, limite, REGEX_TEXTO, 'letras, números y signos básicos ( . , : ; # / - )')

export const especialidad = () =>
  texto('La especialidad', LIMITES.especialidad, REGEX_PERSONA, 'letras, espacios y signos básicos')

export const telefono = () =>
  z
    .string({ error: 'El teléfono es obligatorio' })
    .trim()
    .regex(
      new RegExp(`^\\d{${LIMITES.telefono.min},${LIMITES.telefono.max}}$`),
      `El teléfono debe tener solo números (${LIMITES.telefono.min} u ${LIMITES.telefono.max} dígitos)`,
    )

export const numLicencia = () =>
  z
    .string({ error: 'El número de licencia es obligatorio' })
    .trim()
    .min(LIMITES.numLicencia.min, `El número de licencia debe tener al menos ${LIMITES.numLicencia.min} caracteres`)
    .max(LIMITES.numLicencia.max, `El número de licencia no puede superar los ${LIMITES.numLicencia.max} caracteres`)
    .regex(/^[A-Za-z0-9-]+$/, 'El número de licencia solo admite letras, números y guion')

export const numHistClinica = () =>
  z
    .string({ error: 'El número de historia clínica es obligatorio' })
    .trim()
    .min(LIMITES.numHistClinica.min, 'El número de historia clínica es obligatorio')
    .max(LIMITES.numHistClinica.max, `El número de historia clínica no puede superar los ${LIMITES.numHistClinica.max} caracteres`)
    .regex(/^[A-Za-z0-9-]+$/, 'El número de historia clínica solo admite letras, números y guion')

export function entero(campo: string, { min, max }: { min: number; max: number }) {
  return z.preprocess(
    (valor) => (typeof valor === 'string' && /^-?\d+(\.\d+)?$/.test(valor.trim()) ? Number(valor) : valor),
    z
      .number({ error: `${campo}: debe indicar un número` })
      .int(`${campo}: debe ser un número entero (sin decimales)`)
      .min(min, `${campo}: no puede ser menor que ${min}`)
      .max(max, `${campo}: no puede ser mayor que ${max}`),
  )
}

export const idEntero = (campo: string) => entero(campo, { min: 1, max: 2147483647 })

function edadEn(fecha: string, hoy: Date): number {
  const [y, m, d] = fecha.split('-').map(Number)
  let edad = hoy.getFullYear() - y
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) edad--
  return edad
}
export const fechaNacimiento = () =>
  z
    .string({ error: 'La fecha de nacimiento es obligatoria' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato AAAA-MM-DD')
    .refine((v) => {
      const [y, m, d] = v.split('-').map(Number)
      const f = new Date(y, m - 1, d)
      return f.getFullYear() === y && f.getMonth() === m - 1 && f.getDate() === d
    }, 'La fecha de nacimiento no es una fecha válida')
    .refine((v) => new Date(`${v}T00:00:00`) <= new Date(), 'La fecha de nacimiento no puede ser futura')
    .refine(
      (v) => edadEn(v, new Date()) >= LIMITES.edadPaciente.min,
      `El paciente debe tener al menos ${LIMITES.edadPaciente.min} años`,
    )
    .refine(
      (v) => edadEn(v, new Date()) <= LIMITES.edadPaciente.max,
      `La fecha de nacimiento no es realista (máximo ${LIMITES.edadPaciente.max} años de edad)`,
    )

export const nombreUsuario = () =>
  z
    .string({ error: 'El usuario es obligatorio' })
    .trim()
    .min(LIMITES.usuario.min, `El usuario debe tener al menos ${LIMITES.usuario.min} caracteres`)
    .max(LIMITES.usuario.max, `El usuario no puede superar los ${LIMITES.usuario.max} caracteres`)
    .regex(/^[A-Za-z0-9._-]+$/, 'El usuario solo admite letras, números, punto, guion y guion bajo')

export const contrasenaNueva = () =>
  z
    .string({ error: 'La contraseña es obligatoria' })
    .min(LIMITES.contrasena.min, `La contraseña debe tener al menos ${LIMITES.contrasena.min} caracteres`)
    .max(LIMITES.contrasena.max, `La contraseña no puede superar los ${LIMITES.contrasena.max} caracteres`)
