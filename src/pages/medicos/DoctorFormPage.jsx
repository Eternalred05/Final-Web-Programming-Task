import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { useCatalogos } from '../../hooks/useCatalogos'
import {
  LIMITES,
  filtrarCodigo,
  filtrarPersona,
  primerError,
  soloDigitos,
  validarCodigo,
  validarEntero,
  validarEspecialidad,
  validarPersona,
  validarTelefono,
} from '../../utils/validaciones'

const VACIO = { nombremed: '', telefono: '', especialidad: '', numlicencia: '', experiencia: '', codunidad: '' }

export default function DoctorFormPage() {
  const navigate = useNavigate()
  const { codmedico } = useParams()
  const isEdit = Boolean(codmedico)
  const { unidades = [], error: errorCarga } = useCatalogos(['unidades'])
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/doctores/${codmedico}`)
      .then(({ data }) =>
        setForm({
          nombremed: data.nombremed,
          telefono: data.telefono ?? '',
          especialidad: data.especialidad,
          numlicencia: data.numlicencia,
          experiencia: String(data.experiencia),
          codunidad: String(data.codunidad),
        }),
      )
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el doctor'))
  }, [isEdit, codmedico])

  const cambiar = (campo, filtro = (v) => v) => (e) => setForm({ ...form, [campo]: filtro(e.target.value) })

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = primerError(
      validarPersona(form.nombremed, 'El nombre del médico'),
      validarEspecialidad(form.especialidad),
      validarCodigo(form.numlicencia, 'El número de licencia', LIMITES.numLicencia),
      validarTelefono(form.telefono),
      validarEntero(form.experiencia, 'Los años de experiencia', LIMITES.experiencia),
      form.codunidad ? '' : 'Seleccione una unidad',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = {
        nombremed: form.nombremed.trim(),
        telefono: form.telefono,
        especialidad: form.especialidad.trim(),
        numlicencia: form.numlicencia,
        experiencia: Number(form.experiencia),
        codunidad: Number(form.codunidad),
      }
      if (isEdit) {
        await api.put(`/doctores/${codmedico}`, body)
      } else {
        await api.post('/doctores', body)
      }
      navigate('/doctores')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el doctor')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Doctor' : 'Añadir Doctor al Sistema'}</h1>
          <p className="panel-subtitle">Ingrese los datos del doctor</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            id="nombremed"
            label="Nombre y apellidos"
            value={form.nombremed}
            maxLength={LIMITES.nombrePersona.max}
            ayuda="Solo letras y espacios."
            onChange={cambiar('nombremed', filtrarPersona)}
          />
          <Campo
            id="especialidad"
            label="Especialidad"
            value={form.especialidad}
            maxLength={LIMITES.especialidad.max}
            ayuda="Solo letras y espacios."
            onChange={cambiar('especialidad', filtrarPersona)}
          />
          <Campo
            id="numlicencia"
            label="Número de licencia médica"
            value={form.numlicencia}
            maxLength={LIMITES.numLicencia.max}
            ayuda="Letras, números y guion."
            onChange={cambiar('numlicencia', filtrarCodigo)}
          />
          <Campo
            id="telefono"
            label="Teléfono"
            inputMode="numeric"
            value={form.telefono}
            maxLength={LIMITES.telefono.max}
            ayuda={`Solo números (${LIMITES.telefono.min} u ${LIMITES.telefono.max} dígitos).`}
            onChange={cambiar('telefono', soloDigitos)}
          />
          <Campo
            id="experiencia"
            label="Años de experiencia"
            inputMode="numeric"
            value={form.experiencia}
            maxLength={String(LIMITES.experiencia.max).length}
            ayuda={`Número entero entre ${LIMITES.experiencia.min} y ${LIMITES.experiencia.max}.`}
            onChange={cambiar('experiencia', soloDigitos)}
          />
          <Campo as="select" id="codunidad" label="Unidad" value={form.codunidad} disabled={isEdit} onChange={cambiar('codunidad')}>
            <option value="">Seleccione una unidad</option>
            {unidades.map((u) => (
              <option key={u.codunidad} value={u.codunidad}>{u.nombreunidad}</option>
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
