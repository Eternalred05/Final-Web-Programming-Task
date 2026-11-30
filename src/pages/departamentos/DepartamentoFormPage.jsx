import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { useCatalogos } from '../../hooks/useCatalogos'
import { LIMITES, filtrarNombre, primerError, validarNombre } from '../../utils/validaciones'

export default function DepartamentoFormPage() {
  const navigate = useNavigate()
  const { coddpt } = useParams()
  const isEdit = Boolean(coddpt)
  const { hospitales = [], error: errorCarga } = useCatalogos(['hospitales'])
  const [form, setForm] = useState({ nombredpt: '', codhospital: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/departamentos/${coddpt}`)
      .then(({ data }) => setForm({ nombredpt: data.nombredpt, codhospital: String(data.codhospital) }))
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el departamento'))
  }, [isEdit, coddpt])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = primerError(
      validarNombre(form.nombredpt, 'El nombre del departamento', LIMITES.nombreDepartamento),
      form.codhospital ? '' : 'Seleccione un hospital',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = { nombredpt: form.nombredpt.trim(), codhospital: Number(form.codhospital) }
      if (isEdit) {
        await api.put(`/departamentos/${coddpt}`, body)
      } else {
        await api.post('/departamentos', body)
      }
      navigate('/departamentos')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el departamento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Departamento' : 'Añadir Departamento al Sistema'}</h1>
          <p className="panel-subtitle">Ingrese los datos del departamento</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            id="nombredpt"
            label="Nombre"
            value={form.nombredpt}
            maxLength={LIMITES.nombreDepartamento.max}
            ayuda={`Máximo ${LIMITES.nombreDepartamento.max} caracteres.`}
            onChange={(e) => setForm({ ...form, nombredpt: filtrarNombre(e.target.value) })}
          />
          <Campo
            as="select"
            id="codhospital"
            label="Hospital"
            value={form.codhospital}
            disabled={isEdit}
            onChange={(e) => setForm({ ...form, codhospital: e.target.value })}
          >
            <option value="">Seleccione un hospital</option>
            {hospitales.map((h) => (
              <option key={h.codhospital} value={h.codhospital}>{h.nombrehosp}</option>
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
