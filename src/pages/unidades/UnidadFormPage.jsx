import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { useCatalogos } from '../../hooks/useCatalogos'
import { LIMITES, filtrarNombre, filtrarTexto, primerError, validarNombre, validarTextoLibre } from '../../utils/validaciones'

export default function UnidadFormPage() {
  const navigate = useNavigate()
  const { codunidad } = useParams()
  const isEdit = Boolean(codunidad)
  const { departamentos = [], error: errorCarga } = useCatalogos(['departamentos'])
  const [form, setForm] = useState({ nombreunidad: '', ubicacion: '', coddpt: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/unidades/${codunidad}`)
      .then(({ data }) =>
        setForm({ nombreunidad: data.nombreunidad, ubicacion: data.ubicacion, coddpt: String(data.coddpt) }),
      )
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar la unidad'))
  }, [isEdit, codunidad])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = primerError(
      validarNombre(form.nombreunidad, 'El nombre de la unidad', LIMITES.nombreUnidad),
      validarTextoLibre(form.ubicacion, 'La ubicación', LIMITES.ubicacion),
      form.coddpt ? '' : 'Seleccione un departamento',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = {
        nombreunidad: form.nombreunidad.trim(),
        ubicacion: form.ubicacion.trim(),
        coddpt: Number(form.coddpt),
      }
      if (isEdit) {
        await api.put(`/unidades/${codunidad}`, body)
      } else {
        await api.post('/unidades', body)
      }
      navigate('/unidades')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar la unidad')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Unidad' : 'Añadir Unidad al Sistema'}</h1>
          <p className="panel-subtitle">Ingrese los datos de la unidad</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            id="nombreunidad"
            label="Nombre"
            value={form.nombreunidad}
            maxLength={LIMITES.nombreUnidad.max}
            ayuda={`Máximo ${LIMITES.nombreUnidad.max} caracteres.`}
            onChange={(e) => setForm({ ...form, nombreunidad: filtrarNombre(e.target.value) })}
          />
          <Campo
            id="ubicacion"
            label="Ubicación dentro del hospital"
            value={form.ubicacion}
            maxLength={LIMITES.ubicacion.max}
            ayuda={`Máximo ${LIMITES.ubicacion.max} caracteres.`}
            onChange={(e) => setForm({ ...form, ubicacion: filtrarTexto(e.target.value) })}
          />
          <Campo
            as="select"
            id="coddpt"
            label="Departamento"
            value={form.coddpt}
            disabled={isEdit}
            onChange={(e) => setForm({ ...form, coddpt: e.target.value })}
          >
            <option value="">Seleccione un departamento</option>
            {departamentos.map((d) => (
              <option key={d.coddpt} value={d.coddpt}>{d.nombredpt}</option>
            ))}
          </Campo>
          {errorCarga ? <div className="auth-error">{errorCarga}</div> : null}
        </div>
        {error ? <div className="auth-error">{error}</div> : null}
        <div className="form-actions">
          <button className="btn btn-ghost" type="button" onClick={() => navigate(-1)}>Cancelar</button>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Añadir'}
          </button>
        </div>
      </form>
    </section>
  )
}
