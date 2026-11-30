import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { useCatalogos } from '../../hooks/useCatalogos'
import {
  LIMITES,
  filtrarCodigo,
  filtrarPersona,
  filtrarTexto,
  primerError,
  rangoNacimiento,
  validarCodigo,
  validarNacimiento,
  validarPersona,
  validarTextoLibre,
} from '../../utils/validaciones'

const VACIO = {
  nombrepac: '',
  direccion: '',
  numhistclinica: '',
  nacimiento: '',
  codunidad: '',
  atendido: false,
  causa: '',
}

export default function PacienteFormPage() {
  const navigate = useNavigate()
  const { codunidad: codunidadParam, numhistclinica: histParam } = useParams()
  const isEdit = Boolean(histParam)
  const { unidades = [], error: errorCarga } = useCatalogos(['unidades'])
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const rango = rangoNacimiento()

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/pacientes/${codunidadParam}/${encodeURIComponent(histParam)}`)
      .then(({ data }) =>
        setForm({
          nombrepac: data.nombrepac,
          direccion: data.direccion,
          numhistclinica: data.numhistclinica,
          nacimiento: String(data.nacimiento).split('T')[0],
          codunidad: String(data.codunidad),
          atendido: data.atendido,
          causa: data.causa ?? '',
        }),
      )
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el paciente'))
  }, [isEdit, codunidadParam, histParam])

  const cambiar = (campo, filtro = (v) => v) => (e) => setForm({ ...form, [campo]: filtro(e.target.value) })

  const handleSubmit = async (event) => {
    event.preventDefault()
    const pedirCausa = !isEdit && !form.atendido && form.causa.trim() !== ''
    const invalido = primerError(
      validarPersona(form.nombrepac, 'El nombre del paciente'),
      validarCodigo(form.numhistclinica, 'El número de historia clínica', LIMITES.numHistClinica),
      validarNacimiento(form.nacimiento),
      validarTextoLibre(form.direccion, 'La dirección', LIMITES.direccion),
      form.codunidad ? '' : 'Seleccione una unidad',
      pedirCausa ? validarTextoLibre(form.causa, 'La causa', LIMITES.causa) : '',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = {
        nombrepac: form.nombrepac.trim(),
        direccion: form.direccion.trim(),
        numhistclinica: form.numhistclinica,
        nacimiento: form.nacimiento,
        codunidad: Number(form.codunidad),
        atendido: form.atendido,
        causa: form.atendido ? null : form.causa.trim() || null,
      }
      if (isEdit) {
        await api.put(`/pacientes/${codunidadParam}/${encodeURIComponent(histParam)}`, body)
      } else {
        await api.post('/pacientes', body)
      }
      navigate('/pacientes')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el paciente')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Paciente' : 'Añadir Paciente al Sistema'}</h1>
          <p className="panel-subtitle">Ingrese los datos del paciente</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            id="nombrepac"
            label="Nombre y apellidos"
            value={form.nombrepac}
            maxLength={LIMITES.nombrePersona.max}
            ayuda="Solo letras y espacios."
            onChange={cambiar('nombrepac', filtrarPersona)}
          />
          <Campo
            id="numhistclinica"
            label="Número de historia clínica"
            value={form.numhistclinica}
            maxLength={LIMITES.numHistClinica.max}
            disabled={isEdit}
            ayuda="Letras, números y guion."
            onChange={cambiar('numhistclinica', filtrarCodigo)}
          />
          <Campo
            id="nacimiento"
            label="Fecha de nacimiento"
            type="date"
            min={rango.min}
            max={rango.max}
            value={form.nacimiento}
            ayuda={`El paciente debe tener entre ${LIMITES.edadPaciente.min} y ${LIMITES.edadPaciente.max} años.`}
            onChange={cambiar('nacimiento')}
          />
          <Campo
            id="direccion"
            label="Dirección particular"
            value={form.direccion}
            maxLength={LIMITES.direccion.max}
            ayuda={`Máximo ${LIMITES.direccion.max} caracteres.`}
            onChange={cambiar('direccion', filtrarTexto)}
          />
          <Campo as="select" id="codunidad" label="Unidad" value={form.codunidad} disabled={isEdit} onChange={cambiar('codunidad')}>
            <option value="">Seleccione una unidad</option>
            {unidades.map((u) => (
              <option key={u.codunidad} value={u.codunidad}>{u.nombreunidad}</option>
            ))}
          </Campo>
          {!isEdit ? (
            <div className="form-field">
              <span className="form-label">Estado</span>
              <label className="form-check" htmlFor="atendido">
                <input
                  id="atendido"
                  type="checkbox"
                  checked={form.atendido}
                  onChange={(e) => setForm({ ...form, atendido: e.target.checked })}
                />
                Paciente atendido
              </label>
            </div>
          ) : null}
          {!isEdit && !form.atendido ? (
            <Campo
              id="causa"
              label="Causa por la cual no ha sido atendido"
              value={form.causa}
              maxLength={LIMITES.causa.max}
              ayuda={`Opcional. Máximo ${LIMITES.causa.max} caracteres.`}
              onChange={cambiar('causa', filtrarTexto)}
            />
          ) : null}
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
