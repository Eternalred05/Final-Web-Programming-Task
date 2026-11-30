import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Campo from '../../components/ui/Campo'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import { mensajeError } from '../../utils/format'
import {
  LIMITES,
  filtrarPersona,
  filtrarUsuario,
  primerError,
  validarContrasena,
  validarPersona,
  validarUsuario,
} from '../../utils/validaciones'

const VACIO = { usuario: '', nombre: '', contrasena: '', confirmar: '', admin: 'false' }

export default function UsuarioFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()
  const isEdit = Boolean(id)
  const soyYo = isEdit && Number(id) === user?.idUsuario
  const [form, setForm] = useState(VACIO)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    api
      .get(`/usuarios/${id}`)
      .then(({ data }) =>
        setForm({ ...VACIO, usuario: data.usuario, nombre: data.nombre, admin: String(data.admin) }),
      )
      .catch((err) => setError(mensajeError(err, 'No se pudo cargar el usuario')))
  }, [isEdit, id])

  const cambiar = (campo, filtro = (v) => v) => (e) => setForm({ ...form, [campo]: filtro(e.target.value) })

  const handleSubmit = async (event) => {
    event.preventDefault()
    const invalido = primerError(
      isEdit ? '' : validarUsuario(form.usuario),
      validarPersona(form.nombre, 'El nombre'),
      validarContrasena(form.contrasena, { obligatoria: !isEdit }),
      form.contrasena !== form.confirmar ? 'Las contraseñas no coinciden' : '',
    )
    if (invalido) {
      setError(invalido)
      return
    }
    setError('')
    setLoading(true)
    try {
      const admin = form.admin === 'true'
      if (isEdit) {
        await api.put(`/usuarios/${id}`, {
          nombre: form.nombre.trim(),
          admin,
          contrasena: form.contrasena || undefined,
        })
      } else {
        await api.post('/usuarios', {
          usuario: form.usuario,
          nombre: form.nombre.trim(),
          contrasena: form.contrasena,
          admin,
        })
      }
      navigate('/usuarios')
    } catch (err) {
      setError(mensajeError(err, 'No se pudo guardar el usuario'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-panel">
      <header className="panel-header">
        <div className="panel-title-group">
          <h1 className="panel-title">{isEdit ? 'Editar Usuario' : 'Añadir Usuario al Sistema'}</h1>
          <p className="panel-subtitle">Defina los datos de acceso y el rol del usuario</p>
        </div>
      </header>
      <form className="panel-body" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Campo
            id="usuario"
            label="Usuario (para iniciar sesión)"
            value={form.usuario}
            disabled={isEdit}
            maxLength={LIMITES.usuario.max}
            autoComplete="off"
            ayuda="Letras, números, punto, guion y guion bajo."
            onChange={cambiar('usuario', filtrarUsuario)}
          />
          <Campo
            id="nombre"
            label="Nombre y apellidos"
            value={form.nombre}
            maxLength={LIMITES.nombrePersona.max}
            ayuda="Solo letras y espacios."
            onChange={cambiar('nombre', filtrarPersona)}
          />
          <Campo
            as="select"
            id="admin"
            label="Rol"
            value={form.admin}
            disabled={soyYo}
            ayuda={
              soyYo
                ? 'No puede cambiar su propio rol.'
                : 'El administrador puede agregar, editar y eliminar; el usuario solo consulta y genera.'
            }
            onChange={cambiar('admin')}
          >
            <option value="false">Usuario</option>
            <option value="true">Administrador</option>
          </Campo>
          <Campo
            id="contrasena"
            label={isEdit ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            type="password"
            value={form.contrasena}
            maxLength={LIMITES.contrasena.max}
            autoComplete="new-password"
            ayuda={
              isEdit
                ? 'Déjela vacía para no cambiarla.'
                : `Mínimo ${LIMITES.contrasena.min} caracteres.`
            }
            onChange={cambiar('contrasena')}
          />
          <Campo
            id="confirmar"
            label="Confirmar contraseña"
            type="password"
            value={form.confirmar}
            maxLength={LIMITES.contrasena.max}
            autoComplete="new-password"
            onChange={cambiar('confirmar')}
          />
        </div>
        {error ? <div className="auth-error">{error}</div> : null}
        <div className="form-actions">
          <button className="btn btn-ghost" type="button" onClick={() => navigate(-1)}>Cancelar</button>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
          </button>
        </div>
      </form>
    </section>
  )
}
