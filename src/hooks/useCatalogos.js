import { useEffect, useState } from 'react'
import api from '../services/api'

const ENDPOINTS = {
  hospitales: '/hospitales',
  departamentos: '/departamentos',
  unidades: '/unidades',
  turnos: '/turnos',
  doctores: '/doctores',
}

/**
 * Carga listas de catalogo para combos. Uso: useCatalogos(['hospitales', 'unidades'])
 * Devuelve { hospitales, unidades, ..., cargando, error }.
 */
export function useCatalogos(nombres) {
  const clave = nombres.join(',')
  const [datos, setDatos] = useState({})
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let activo = true
    const lista = clave.split(',')
    Promise.all(lista.map((n) => api.get(ENDPOINTS[n])))
      .then((respuestas) => {
        if (!activo) return
        setDatos(Object.fromEntries(lista.map((n, i) => [n, respuestas[i].data])))
      })
      .catch((err) => {
        if (activo) setError(err.response?.data?.error || 'No se pudieron cargar los datos')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [clave])

  return { ...datos, cargando, error }
}
