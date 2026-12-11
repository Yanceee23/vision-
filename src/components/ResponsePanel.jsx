const estilos = {
  info: 'bg-white border-borde text-texto',
  exito: 'bg-exito-bg border-exito text-exito',
  aviso: 'bg-aviso-bg border-aviso text-aviso',
  error: 'bg-error-bg border-error text-error',
}

export default function ResponsePanel({ children, tipo = 'info', titulo = 'Respuesta' }) {
  const esError = tipo === 'error'
  return (
    <section
      aria-label={titulo}
      aria-live={esError ? 'assertive' : 'polite'}
      role={esError ? 'alert' : 'status'}
      className={`mt-6 rounded-xl border p-4 ${estilos[tipo] ?? estilos.info}`}
    >
      {children}
    </section>
  )
}
