// Campo de formulario con etiqueta y texto de ayuda opcional.
// as="select" para listas desplegables; el resto de props va al input/select.
export default function Campo({ id, label, ayuda, as = 'input', children, ...props }) {
  return (
    <div className="form-field">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      {as === 'select' ? (
        <select className="form-input" id={id} {...props}>
          {children}
        </select>
      ) : (
        <input className="form-input" id={id} {...props} />
      )}
      {ayuda ? <span className="form-hint">{ayuda}</span> : null}
    </div>
  )
}
