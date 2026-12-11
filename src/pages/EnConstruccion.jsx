import { forwardRef } from 'react'
import PageLayout from '../components/PageLayout.jsx'

// Página temporal para cada función hasta que se construya en su bloque
const EnConstruccion = forwardRef(function EnConstruccion({ title, onBack }, ref) {
  return (
    <PageLayout ref={ref} title={title} onBack={onBack}>
      <p className="text-texto2">En construcción.</p>
    </PageLayout>
  )
})

export default EnConstruccion
