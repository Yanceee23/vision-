import { useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Dictado from './pages/Dictado.jsx'
import Lector from './pages/Lector.jsx'
import Objetos from './pages/Objetos.jsx'
import Billetes from './pages/Billetes.jsx'
import Calculadora from './pages/Calculadora.jsx'
import Preguntas from './pages/Preguntas.jsx'
import EnConstruccion from './pages/EnConstruccion.jsx'
import { FEATURES } from './features.js'
import { useAuth } from './auth/AuthContext.jsx'

// view: home | dictado | lector | objetos | calculadora | billetes | preguntas | historial
const TITULOS = {
  ...Object.fromEntries(FEATURES.map((f) => [f.view, f.title])),
  historial: 'Mi historial',
}

const PAGINAS = {
  dictado: Dictado,
  lector: Lector,
  objetos: Objetos,
  billetes: Billetes,
  calculadora: Calculadora,
  preguntas: Preguntas,
}

export default function App() {
  const { session, loading } = useAuth()
  const [view, setView] = useState('home')
  const headingRef = useRef(null)

  // Al cambiar de pantalla, mover el foco al h2 de la nueva vista
  useEffect(() => {
    if (view !== 'home') headingRef.current?.focus()
  }, [view])

  // Al cerrar sesión, volver al inicio
  useEffect(() => {
    if (!session) setView('home')
  }, [session])

  if (loading) {
    return (
      <main className="mx-auto max-w-[720px] px-4 py-10">
        <p role="status">Cargando…</p>
      </main>
    )
  }

  if (!session) return <Login />

  const irInicio = () => setView('home')
  const Pagina = PAGINAS[view]

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[720px] px-4 py-6">
        {view === 'home' ? (
          <Home onNavigate={setView} />
        ) : Pagina ? (
          <Pagina ref={headingRef} onBack={irInicio} />
        ) : (
          <EnConstruccion ref={headingRef} title={TITULOS[view]} onBack={irInicio} />
        )}
      </main>
    </>
  )
}
