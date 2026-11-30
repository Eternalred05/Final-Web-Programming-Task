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
}

const colapsar = (v) => v.replace(/\s{2,}/g, ' ')

export const filtrarPersona = (v) =>
  colapsar(v.replace(/[^\p{L}\p{M}' .-]/gu, '').replace(/^[^\p{L}]+/u, ''))

export const filtrarNombre = (v) =>
  colapsar(v.replace(/[^\p{L}\p{N}\p{M} .,'’()/&°#-]/gu, '').replace(/^[^\p{L}\p{N}]+/u, ''))

export const filtrarTexto = (v) =>
  colapsar(v.replace(/[^\p{L}\p{N}\p{M} .,;:'’()/&°ºª#-]/gu, '').replace(/^[^\p{L}\p{N}]+/u, ''))

export const filtrarCodigo = (v) => v.replace(/[^A-Za-z0-9-]/g, '')
export const filtrarUsuario = (v) => v.replace(/[^A-Za-z0-9._-]/g, '')
export const soloDigitos = (v) => v.replace(/\D/g, '')

const REGEX_PERSONA = /^\p{L}[\p{L}\p{M}' .-]*$/u
const REGEX_NOMBRE = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,'’()/&°#-]*$/u
const REGEX_TEXTO = /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,;:'’()/&°ºª#-]*$/u

function validarTexto(valor, campo, { min, max }, regex, permitido) {
  const v = String(valor ?? '').trim().replace(/\s+/g, ' ')
  if (!v) return `Debe completar ${campo.toLowerCase()}`
  if (v.length < min) return `${campo} debe tener al menos ${min} caracteres`
  if (v.length > max) return `${campo} no puede superar los ${max} caracteres`
  if (!regex.test(v)) return `${campo} solo admite ${permitido}`
  if (!/\p{L}/u.test(v)) return `${campo} debe contener letras`
  return ''
}

export const validarPersona = (v, campo = 'El nombre') =>
  validarTexto(v, campo, LIMITES.nombrePersona, REGEX_PERSONA, 'letras, espacios, apóstrofe, punto y guion')

export const validarNombre = (v, campo, limite) =>
  validarTexto(v, campo, limite, REGEX_NOMBRE, 'letras, números y signos básicos')

export const validarTextoLibre = (v, campo, limite) =>
  validarTexto(v, campo, limite, REGEX_TEXTO, 'letras, números y signos básicos')

export const validarEspecialidad = (v) =>
  validarTexto(v, 'La especialidad', LIMITES.especialidad, REGEX_PERSONA, 'letras, espacios y signos básicos')

export function validarTelefono(v) {
  const { min, max } = LIMITES.telefono
  if (!/^\d+$/.test(v ?? '')) return 'El teléfono debe tener solo números'
  if (v.length < min || v.length > max) return `El teléfono debe tener ${min} u ${max} dígitos`
  return ''
}

export function validarCodigo(v, campo, { min, max }) {
  if (!v) return `Debe completar ${campo.toLowerCase()}`
  if (v.length < min) return `${campo} debe tener al menos ${min} caracteres`
  if (v.length > max) return `${campo} no puede superar los ${max} caracteres`
  if (!/^[A-Za-z0-9-]+$/.test(v)) return `${campo} solo admite letras, números y guion`
  return ''
}

/** Entero estricto dentro de un rango (no admite decimales ni vacio). */
export function validarEntero(v, campo, { min, max }) {
  const texto = String(v ?? '').trim()
  if (texto === '') return `Debe completar ${campo.toLowerCase()}`
  if (!/^\d+$/.test(texto)) return `${campo}: debe ser un número entero (sin decimales)`
  const n = Number(texto)
  if (n < min) return `${campo}: no puede ser menor que ${min}`
  if (n > max) return `${campo}: no puede ser mayor que ${max}`
  return ''
}

export function validarUsuario(v) {
  const { min, max } = LIMITES.usuario
  if (!v) return 'El usuario es obligatorio'
  if (v.length < min) return `El usuario debe tener al menos ${min} caracteres`
  if (v.length > max) return `El usuario no puede superar los ${max} caracteres`
  return ''
}

export function validarContrasena(v, { obligatoria = true } = {}) {
  const { min, max } = LIMITES.contrasena
  if (!v) return obligatoria ? 'La contraseña es obligatoria' : ''
  if (v.length < min) return `La contraseña debe tener al menos ${min} caracteres`
  if (v.length > max) return `La contraseña no puede superar los ${max} caracteres`
  return ''
}

const dosDigitos = (n) => String(n).padStart(2, '0')
const aISO = (f) => `${f.getFullYear()}-${dosDigitos(f.getMonth() + 1)}-${dosDigitos(f.getDate())}`

export function rangoNacimiento(hoy = new Date()) {
  const { min: edadMin, max: edadMax } = LIMITES.edadPaciente
  return {
    min: aISO(new Date(hoy.getFullYear() - edadMax, hoy.getMonth(), hoy.getDate())),
    max: aISO(new Date(hoy.getFullYear() - edadMin, hoy.getMonth(), hoy.getDate())),
  }
}

export function validarNacimiento(v) {
  if (!v) return 'La fecha de nacimiento es obligatoria'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return 'La fecha de nacimiento no es válida'
  const [y, m, d] = v.split('-').map(Number)
  const f = new Date(y, m - 1, d)
  if (f.getFullYear() !== y || f.getMonth() !== m - 1 || f.getDate() !== d) {
    return 'La fecha de nacimiento no es una fecha válida'
  }
  if (f > new Date()) return 'La fecha de nacimiento no puede ser futura'
  const { min, max } = rangoNacimiento()
  if (v > max) return `El paciente debe tener al menos ${LIMITES.edadPaciente.min} años`
  if (v < min) return `La fecha de nacimiento no es realista (máximo ${LIMITES.edadPaciente.max} años de edad)`
  return ''
}

export const primerError = (...errores) => errores.find((e) => e) ?? ''
