import { History } from 'lucide-react'
import FeatureCard from '../components/FeatureCard.jsx'
import { FEATURES } from '../features.js'

export default function Home({ onNavigate }) {
  return (
    <>
      <h1 className="text-3xl font-bold text-texto">VISIÓN ACCESIBLE</h1>
      <p className="mt-2 text-texto2">
        Web para personas ciegas que lee, escucha y describe lo que la cámara ve.
      </p>

      <nav aria-label="Funciones" className="mt-6">
        <ul className="grid gap-3">
          {FEATURES.map((f) => (
            <FeatureCard
              key={f.view}
              icon={f.icon}
              title={f.title}
              description={f.description}
              onClick={() => onNavigate(f.view)}
            />
          ))}
        </ul>
      </nav>

      <button
        type="button"
        onClick={() => onNavigate('historial')}
        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-secundario px-4 font-semibold text-texto"
      >
        <History aria-hidden="true" className="h-5 w-5" />
        Mi historial
      </button>
    </>
  )
}
