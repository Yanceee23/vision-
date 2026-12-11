import { ArrowLeft } from 'lucide-react'

export default function BackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-secundario px-4 font-semibold text-texto"
    >
      <ArrowLeft aria-hidden="true" className="h-5 w-5" />
      Volver al inicio
    </button>
  )
}
