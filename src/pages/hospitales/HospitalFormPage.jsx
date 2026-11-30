import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { LIMITES, filtrarNombre, validarNombre } from '../../utils/validaciones'

export default function HospitalFormPage() {
  const navigate = useNavigate()
  const { codhospital } = useParams()
  const isEdit = Boolean(codhospital)
  const [nombrehosp, setNombrehosp] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/hospitales/${codhospital}`)
      .then(({ data }) => setNombrehosp(data.nombrehosp))
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el hospital'))
  }, [isEdit, codhospital])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = validarNombre(nombrehosp, 'El nombre del hospital', LIMITES.nombreHospital)
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = { nombrehosp: nombrehosp.trim() }
      if (isEdit) {
        await api.put(`/hospitales/${codhospital}`, body)
      } else {
        await api.post('/hospitales', body)
      }
      navigate('/hospitales')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el hospital')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Hospital' : 'Añadir Hospital al Sistema'}</h1>
          <p className="panel-subtitle">Ingrese los datos del hospital</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {isEdit ? <Campo id="codhospital" label="Código" value={codhospital} disabled /> : null}
          <Campo
            id="nombrehosp"
            label="Nombre"
            value={nombrehosp}
            maxLength={LIMITES.nombreHospital.max}
            ayuda={`Letras, números y signos básicos. Máximo ${LIMITES.nombreHospital.max} caracteres.`}
            onChange={(e) => setNombrehosp(filtrarNombre(e.target.value))}
          />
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
