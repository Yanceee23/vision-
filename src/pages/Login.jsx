import { useRef, useState } from 'react'
import { LogIn, UserPlus, UserRound } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import Button from '../components/Button.jsx'

function traducirError(error) {
  const msg = (error?.message ?? '').toLowerCase()
  if (msg.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (msg.includes('already registered') || msg.includes('already been registered'))
    return 'Ese correo ya está registrado. Usa «Entrar».'
  if (msg.includes('at least 6') || msg.includes('password should be'))
    return 'La contraseña debe tener al menos 6 caracteres.'
  if (msg.includes('email not confirmed')) return 'Falta confirmar el correo. Revisa tu bandeja de entrada.'
  if (msg.includes('anonymous sign-ins are disabled')) return 'El acceso sin cuenta no está activado todavía.'
  if (msg.includes('invalid') && msg.includes('email')) return 'Escribe un correo válido.'
  if (msg.includes('rate limit') || msg.includes('too many')) return 'Demasiados intentos. Espera un minuto.'
  if (msg.includes('failed to fetch') || msg.includes('network'))
    return 'No se pudo conectar con el servidor. Revisa tu conexión.'
  return 'No se pudo completar. Intenta de nuevo.'
}

export default function Login() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const errorRef = useRef(null)

  const mostrarError = (texto) => {
    setError(texto)
    // Mover el foco al mensaje para que el lector de pantalla lo lea
    setTimeout(() => errorRef.current?.focus(), 0)
  }

  const validar = () => {
    if (!correo.trim()) return 'Escribe tu correo.'
    if (contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres.'
    return ''
  }

  const ejecutar = async (accion) => {
    setError('')
    setAviso('')
    if (accion !== 'anonimo') {
      const problema = validar()
      if (problema) return mostrarError(problema)
    }
    setCargando(true)
    try {
      let resultado
      if (accion === 'entrar') {
        resultado = await supabase.auth.signInWithPassword({ email: correo.trim(), password: contrasena })
      } else if (accion === 'crear') {
        resultado = await supabase.auth.signUp({ email: correo.trim(), password: contrasena })
        if (!resultado.error && !resultado.data.session) {
          setAviso('Cuenta creada. Revisa tu correo para confirmarla y luego entra.')
        }
      } else {
        resultado = await supabase.auth.signInAnonymously()
      }
      if (resultado.error) mostrarError(traducirError(resultado.error))
    } catch (err) {
      mostrarError(traducirError(err))
    } finally {
      setCargando(false)
    }
  }

  const alEnviar = (e) => {
    e.preventDefault()
    ejecutar('entrar')
  }

  return (
    <main className="mx-auto max-w-[720px] px-4 py-10">
      <h1 className="text-3xl font-bold text-texto">VISIÓN ACCESIBLE</h1>
      <p className="mt-2 text-texto2">
        Web para personas ciegas que lee, escucha y describe lo que la cámara ve.
      </p>

      <section aria-labelledby="titulo-acceso" className="mt-8 rounded-xl border border-borde bg-white p-6">
        <h2 id="titulo-acceso" className="text-2xl font-bold text-texto">
          Entrar
        </h2>

        <Button
          variante="primario"
          icon={UserRound}
          className="mt-4 w-full text-lg"
          onClick={() => ejecutar('anonimo')}
          disabled={cargando}
        >
          Probar sin cuenta
        </Button>

        <p className="mt-6 text-texto2">O entra con tu correo:</p>

        <form onSubmit={alEnviar} className="mt-3 grid gap-4" noValidate>
          <div className="grid gap-1">
            <label htmlFor="correo" className="font-semibold">
              Correo
            </label>
            <input
              id="correo"
              type="email"
              autoComplete="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              className="min-h-12 rounded-xl border border-texto2 bg-white px-3 text-texto"
            />
          </div>

          <div className="grid gap-1">
            <label htmlFor="contrasena" className="font-semibold">
              Contraseña
            </label>
            <input
              id="contrasena"
              type="password"
              autoComplete="current-password"
              minLength={6}
              required
              aria-describedby="ayuda-contrasena"
              value={contrasena}
              onChange={(e) => setContrasena(e.target.value)}
              className="min-h-12 rounded-xl border border-texto2 bg-white px-3 text-texto"
            />
            <p id="ayuda-contrasena" className="text-base text-texto2">
              Mínimo 6 caracteres.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" variante="primario" icon={LogIn} disabled={cargando}>
              Entrar
            </Button>
            <Button variante="secundario" icon={UserPlus} onClick={() => ejecutar('crear')} disabled={cargando}>
              Crear cuenta
            </Button>
          </div>
        </form>

        <div aria-live="polite" className="mt-4">
          {cargando && <p className="text-texto2">Entrando…</p>}
          {aviso && <p className="rounded-xl bg-exito-bg p-3 text-exito">{aviso}</p>}
        </div>

        <div aria-live="assertive">
          {error && (
            <p ref={errorRef} tabIndex={-1} role="alert" className="mt-4 rounded-xl bg-error-bg p-3 text-error">
              {error}
            </p>
          )}
        </div>
      </section>
    </main>
  )
}
