const variantes = {
  primario: 'bg-primario text-white hover:bg-[#335f7c]',
  secundario: 'bg-secundario text-texto hover:bg-[#d4e4ef]',
}

// Botón base: mínimo 48 px de alto, esquinas de 12 px, icono siempre con texto
export default function Button({ variante = 'primario', icon: Icon, children, className = '', ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${variantes[variante]} ${className}`}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />}
      {children}
    </button>
  )
}
