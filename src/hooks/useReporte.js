import { useCallback, useRef, useState } from 'react'
import api from '../services/api'

/**
 * Llama a /reportes/<ruta> con los filtros indicados.
 * datos === null significa "aun no se ha generado"; [] significa "sin resultados".
 */
export function useReporte(ruta) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const ultima = useRef(0)

  const generar = useCallback(
    async (filtros = {}) => {
      const numero = ++ultima.current
      setCargando(true)
      setError('')
      try {
        const params = Object.fromEntries(
          Object.entries(filtros).filter(([, v]) => v !== '' && v != null),
        )
        const { data } = await api.get(`/reportes/${ruta}`, { params })
        if (numero === ultima.current) setDatos(data)
      } catch (err) {
        if (numero !== ultima.current) return
        setDatos(null)
        setError(err.response?.data?.error || 'No se pudo generar el reporte')
      } finally {
        if (numero === ultima.current) setCargando(false)
      }
    },
    [ruta],
  )

  return { datos, cargando, error, generar }
}
