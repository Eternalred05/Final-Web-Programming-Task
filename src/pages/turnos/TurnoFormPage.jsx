import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import api from '../../services/api'
import { useCatalogos } from '../../hooks/useCatalogos'
import { LIMITES, primerError, soloDigitos, validarEntero } from '../../utils/validaciones'

const VACIO = { codunidad: '', numturno: '', cantpacientes: '', pacientesatend: 0, codmedico: '' }

// Igual que en la app Java: al crear un turno los pacientes atendidos empiezan en 0
// (solo se incrementan al atender pacientes); aqui solo se indican los pacientes a asignar.
export default function TurnoFormPage() {
  const navigate = useNavigate()
  const { codunidad: codunidadParam, numturno: numturnoParam } = useParams()
  const isEdit = Boolean(numturnoParam)
  const { unidades = [], doctores = [], error: errorCarga } = useCatalogos(['unidades', 'doctores'])
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/turnos/${codunidadParam}/${numturnoParam}`)
      .then(({ data }) =>
        setForm({
          codunidad: String(data.codunidad),
          numturno: String(data.numturno),
          cantpacientes: String(data.cantpacientes),
          pacientesatend: data.pacientesatend,
          codmedico: String(data.codmedico),
        }),
      )
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el turno'))
  }, [isEdit, codunidadParam, numturnoParam])

  // El medico debe ser de la unidad elegida (como en Java)
  const doctoresDeUnidad = doctores.filter((d) => String(d.codunidad) === String(form.codunidad))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = primerError(
      form.codunidad ? '' : 'Seleccione una unidad',
      validarEntero(form.numturno, 'El número de turno', LIMITES.numTurno),
      form.codmedico ? '' : 'Seleccione el médico responsable',
      validarEntero(form.cantpacientes, 'Los pacientes a asignar', LIMITES.pacientesTurno),
      Number(form.cantpacientes) < Number(form.pacientesatend)
        ? `No se puede asignar menos pacientes (${form.cantpacientes}) que los ya atendidos (${form.pacientesatend}).`
        : '',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const body = {
        codunidad: Number(form.codunidad),
        numturno: Number(form.numturno),
        cantpacientes: Number(form.cantpacientes),
        pacientesatend: Number(form.pacientesatend),
        codmedico: Number(form.codmedico),
      }
      if (isEdit) {
        await api.put(`/turnos/${codunidadParam}/${numturnoParam}`, body)
      } else {
        await api.post('/turnos', body)
      }
      navigate('/turnos')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el turno')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Turno' : 'Crear Turno'}</h1>
          <p className="panel-subtitle">Los pacientes atendidos se registran al atender pacientes</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            as="select"
            id="codunidad"
            label="Unidad"
            value={form.codunidad}
            disabled={isEdit}
            onChange={(e) => setForm({ ...form, codunidad: e.target.value, codmedico: '' })}
          >
            <option value="">Seleccione una unidad</option>
            {unidades.map((u) => (
              <option key={u.codunidad} value={u.codunidad}>{u.nombreunidad}</option>
            ))}
          </Campo>
          <Campo
            as="select"
            id="codmedico"
            label="Médico responsable"
            value={form.codmedico}
            disabled={isEdit || !form.codunidad}
            onChange={(e) => setForm({ ...form, codmedico: e.target.value })}
          >
            <option value="">
              {form.codunidad && doctoresDeUnidad.length === 0 ? 'La unidad no tiene médicos' : 'Seleccione un médico'}
            </option>
            {doctoresDeUnidad.map((d) => (
              <option key={d.codmedico} value={d.codmedico}>{d.nombremed}</option>
            ))}
          </Campo>
          <Campo
            id="numturno"
            label="Número de turno"
            inputMode="numeric"
            value={form.numturno}
            disabled={isEdit}
            maxLength={String(LIMITES.numTurno.max).length}
            ayuda={`Número entero entre ${LIMITES.numTurno.min} y ${LIMITES.numTurno.max}.`}
            onChange={(e) => setForm({ ...form, numturno: soloDigitos(e.target.value) })}
          />
          <Campo
            id="cantpacientes"
            label="Pacientes a asignar"
            inputMode="numeric"
            value={form.cantpacientes}
            maxLength={String(LIMITES.pacientesTurno.max).length}
            ayuda={`Número entero entre ${LIMITES.pacientesTurno.min} y ${LIMITES.pacientesTurno.max}.`}
            onChange={(e) => setForm({ ...form, cantpacientes: soloDigitos(e.target.value) })}
          />
          {isEdit ? (
            <Campo id="pacientesatend" label="Pacientes atendidos" value={form.pacientesatend} disabled />
          ) : null}
          {errorCarga ? <div className="auth-error">{errorCarga}</div> : null}
        </div>
        {error ? <div className="auth-error">{error}</div> : null}
        <div className="form-actions">
          <button className="btn btn-ghost" type="button" onClick={() => navigate(-1)}>Cancelar</button>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Guardar'}
          </button>
        </div>
      </form>
    </section>
  )
}
