export default function FeatureCard({ icon: Icon, title, description, onClick }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex min-h-12 w-full items-start gap-4 rounded-xl border border-borde bg-white p-4 text-left text-texto hover:bg-secundario"
      >
        <Icon aria-hidden="true" className="mt-1 h-7 w-7 shrink-0 text-primario" />
        <span>
          <span className="block text-lg font-semibold">{title}</span>
          <span className="block text-base text-texto2">{description}</span>
        </span>
      </button>
    </li>
  )
}
