import { useCatalogos } from '../../hooks/useCatalogos'

export const FILTRO_VACIO = { hospital: '', dpt: '', unidad: '', turno: '' }

/**
 * Combos en cascada Hospital -> Departamento -> Unidad (-> Turno), con la opcion
 * "Todos" en cada nivel, igual que las pantallas de reportes de la app Java.
 * `value` y `onChange` manejan { hospital, dpt, unidad, turno } (strings; '' = todos).
 */
export default function FiltroUbicacion({ value, onChange, conTurno = false }) {
  const { hospitales = [], departamentos = [], unidades = [], turnos = [], cargando, error } =
    useCatalogos(conTurno ? ['hospitales', 'departamentos', 'unidades', 'turnos'] : ['hospitales', 'departamentos', 'unidades'])

  const dptsVisibles = value.hospital
    ? departamentos.filter((d) => d.codhospital === Number(value.hospital))
    : departamentos

  const unidadesVisibles = unidades.filter((u) => {
    if (value.dpt) return u.coddpt === Number(value.dpt)
    if (value.hospital) return dptsVisibles.some((d) => d.coddpt === u.coddpt)
    return true
  })

  const turnosVisibles = value.unidad
    ? turnos.filter((t) => t.codunidad === Number(value.unidad))
    : []

  const cambiar = (campo) => (event) => {
    const nuevo = { ...value, [campo]: event.target.value }
    // Al cambiar un nivel se reinician los niveles inferiores
    if (campo === 'hospital') Object.assign(nuevo, { dpt: '', unidad: '', turno: '' })
    if (campo === 'dpt') Object.assign(nuevo, { unidad: '', turno: '' })
    if (campo === 'unidad') nuevo.turno = ''
    onChange(nuevo)
  }

  return (
    <>
      {error ? <div className="auth-error">{error}</div> : null}
      <div className="panel-filters">
        <div className="filter-field">
          <label className="filter-label" htmlFor="f-hospital">Hospital</label>
          <select id="f-hospital" className="filter-select" value={value.hospital} onChange={cambiar('hospital')} disabled={cargando}>
            <option value="">-- Todos los hospitales --</option>
            {hospitales.map((h) => (
              <option key={h.codhospital} value={h.codhospital}>{h.nombrehosp}</option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label className="filter-label" htmlFor="f-dpt">Departamento</label>
          <select id="f-dpt" className="filter-select" value={value.dpt} onChange={cambiar('dpt')} disabled={cargando}>
            <option value="">-- Todos los departamentos --</option>
            {dptsVisibles.map((d) => (
              <option key={d.coddpt} value={d.coddpt}>{d.nombredpt}</option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label className="filter-label" htmlFor="f-unidad">Unidad</label>
          <select id="f-unidad" className="filter-select" value={value.unidad} onChange={cambiar('unidad')} disabled={cargando}>
            <option value="">-- Todas las unidades --</option>
            {unidadesVisibles.map((u) => (
              <option key={u.codunidad} value={u.codunidad}>{u.nombreunidad}</option>
            ))}
          </select>
        </div>
        {conTurno ? (
          <div className="filter-field">
            <label className="filter-label" htmlFor="f-turno">Turno</label>
            <select
              id="f-turno"
              className="filter-select"
              value={value.turno}
              onChange={cambiar('turno')}
              disabled={cargando || !value.unidad}
            >
              <option value="">{value.unidad ? '-- Todos los turnos --' : '-- Seleccione una unidad --'}</option>
              {turnosVisibles.map((t) => (
                <option key={t.numturno} value={t.numturno}>Turno #{t.numturno}</option>
              ))}
            </select>
          </div>
        ) : null}
      </div>
    </>
  )
}
