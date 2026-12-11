import { forwardRef } from 'react'
import BackButton from './BackButton.jsx'

// Estructura común de cada función: Volver, h2 (recibe el foco) y contenido
const PageLayout = forwardRef(function PageLayout({ title, onBack, children }, ref) {
  return (
    <section>
      <BackButton onClick={onBack} />
      <h2 ref={ref} tabIndex={-1} className="mt-6 text-2xl font-bold text-texto">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
})

export default PageLayout
